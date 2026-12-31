<?php

use App\Enums\MealPlanSchemaType;
use App\Enums\MealPlanSlotType;
use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Models\CustomerProfile;
use App\Models\Meal;
use App\Models\MealPlan;
use App\Models\MealPlanDayMeal;
use App\Services\BalancedCanonicalMealRecipeRefiner;
use App\Services\Nutrition\FullCraftDayMenuBuilder;
use App\Services\Nutrition\ProductionWeeklyMenuSchedule;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('production weekday soups stay capped at slots 1 and 2', function () {
    $profile = CustomerProfile::factory()->create([
        'daily_calorie_target' => 1500,
        'protein_percentage' => 35,
        'carb_percentage' => 35,
        'fat_percentage' => 30,
        'diet_protocol' => 'balanced',
    ]);

    $breakfast = Meal::factory()->tiers()->create([
        'name' => 'Gouda & Spinach Scramble',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 300,
    ]);
    $main = Meal::factory()->tiers()->create([
        'name' => 'Cap Test Main',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 420,
    ]);
    $soupOne = Meal::factory()->tiers()->create([
        'name' => 'Cap Soup One',
        'meal_type' => MealType::Soup,
        'category' => RecipeCategory::Soup,
        'total_calories' => 140,
    ]);
    $soupTwo = Meal::factory()->tiers()->create([
        'name' => 'Cap Soup Two',
        'meal_type' => MealType::Soup,
        'category' => RecipeCategory::Soup,
        'total_calories' => 120,
    ]);
    $soupThree = Meal::factory()->tiers()->create([
        'name' => 'Cap Soup Three',
        'meal_type' => MealType::Soup,
        'category' => RecipeCategory::Soup,
        'total_calories' => 130,
    ]);

    $plan = MealPlan::query()->create([
        'name' => 'Side cap weekly plan',
        'goal' => 'Two-option soup cap',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => 'balanced',
        'published_starts_on' => now()->toDateString(),
        'published_ends_on' => now()->addDays(6)->toDateString(),
    ]);

    foreach (
        [
            [MealPlanSlotType::Breakfast, 1, $breakfast],
            [MealPlanSlotType::Main, 1, $main],
            [MealPlanSlotType::Soup, 1, $soupOne],
            [MealPlanSlotType::Soup, 2, $soupTwo],
            [MealPlanSlotType::Soup, 3, $soupThree],
        ] as [$slotType, $slotIndex, $meal]
    ) {
        MealPlanDayMeal::query()->create([
            'meal_plan_id' => $plan->id,
            'meal_id' => $meal->id,
            'day_number' => 1,
            'slot_type' => $slotType->value,
            'slot_index' => $slotIndex,
            'is_option_b' => false,
        ]);
    }

    config(['customer_nutrition.production_meal_plan_id' => $plan->id]);

    $soups = ProductionWeeklyMenuSchedule::scheduledSoupsByWeekday($profile, $plan, [
        'craft_key' => 'full',
        'day_of_week' => 1,
    ]);
    $day = ProductionWeeklyMenuSchedule::scheduledFullCraftByWeekday($profile, $plan, [
        'craft_key' => 'full',
        'day_of_week' => 1,
    ]);

    expect($soups[1] ?? [])->toHaveCount(2)
        ->and(collect($soups[1])->pluck('name')->all())->toBe(['Cap Soup One', 'Cap Soup Two'])
        ->and($day[1]['soup'] ?? [])->toHaveCount(2)
        ->and(collect($day[1]['soup'])->pluck('name')->all())->toBe(['Cap Soup One', 'Cap Soup Two']);
});

test('rotation dessert fallback keeps the weekday dessert deck at two options', function () {
    $profile = CustomerProfile::factory()->create([
        'daily_calorie_target' => 1500,
        'protein_percentage' => 35,
        'carb_percentage' => 35,
        'fat_percentage' => 30,
        'diet_protocol' => 'balanced',
    ]);

    $breakfast = Meal::factory()->tiers()->create([
        'name' => 'Gouda & Spinach Scramble',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 300,
    ]);
    $main = Meal::factory()->tiers()->create([
        'name' => 'Cap Test Main Dessert',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 420,
    ]);
    $baked = Meal::factory()->tiers()->create([
        'name' => 'Chocolate Orange Brownie',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 180,
    ]);
    $fruit = Meal::factory()->tiers()->create([
        'name' => 'Fruit Salad Bowl',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 150,
    ]);
    Meal::factory()->tiers()->create([
        'name' => BalancedCanonicalMealRecipeRefiner::CARROT_DESSERT_NAME,
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 170,
    ]);

    $plan = MealPlan::query()->create([
        'name' => 'Side cap dessert weekly plan',
        'goal' => 'Two-option dessert cap',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => 'balanced',
        'published_starts_on' => now()->toDateString(),
        'published_ends_on' => now()->addDays(6)->toDateString(),
    ]);

    foreach (
        [
            [MealPlanSlotType::Breakfast, 1, $breakfast],
            [MealPlanSlotType::Main, 1, $main],
            [MealPlanSlotType::Dessert, 1, $baked],
            [MealPlanSlotType::Dessert, 2, $fruit],
        ] as [$slotType, $slotIndex, $meal]
    ) {
        MealPlanDayMeal::query()->create([
            'meal_plan_id' => $plan->id,
            'meal_id' => $meal->id,
            'day_number' => 1,
            'slot_type' => $slotType->value,
            'slot_index' => $slotIndex,
            'is_option_b' => false,
        ]);
    }

    config(['customer_nutrition.production_meal_plan_id' => $plan->id]);

    $day = ProductionWeeklyMenuSchedule::scheduledFullCraftByWeekday($profile, $plan, [
        'craft_key' => 'full',
        'day_of_week' => 1,
    ]);

    expect($day[1]['desserts'] ?? [])->toHaveCount(2);
});

test('admin preview day builder caps side salads desserts and soups at two options', function () {
    $profile = CustomerProfile::factory()->create([
        'daily_calorie_target' => 1500,
        'protein_percentage' => 35,
        'carb_percentage' => 35,
        'fat_percentage' => 30,
        'diet_protocol' => 'balanced',
    ]);

    $plan = MealPlan::query()->create([
        'name' => 'Preview cap weekly plan',
        'goal' => 'Two-option preview cap',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => 'balanced',
    ]);

    $rows = collect();
    foreach (
        [
            [MealPlanSlotType::Salad, RecipeCategory::SideSalad, MealType::Salad, 'Preview Salad'],
            [MealPlanSlotType::Dessert, RecipeCategory::Dessert, MealType::Dessert, 'Preview Dessert'],
            [MealPlanSlotType::Soup, RecipeCategory::Soup, MealType::Soup, 'Preview Soup'],
        ] as [$slotType, $category, $mealType, $prefix]
    ) {
        foreach ([1, 2, 3] as $slotIndex) {
            $meal = Meal::factory()->tiers()->create([
                'name' => $prefix.' '.$slotIndex,
                'meal_type' => $mealType,
                'category' => $category,
                'total_calories' => 140,
            ]);

            $rows->push(MealPlanDayMeal::query()->create([
                'meal_plan_id' => $plan->id,
                'meal_id' => $meal->id,
                'day_number' => 1,
                'slot_type' => $slotType->value,
                'slot_index' => $slotIndex,
                'is_option_b' => false,
            ])->setRelation('meal', $meal));
        }
    }

    $built = FullCraftDayMenuBuilder::buildPreviewDayFromRows($profile, 1, $rows);

    expect($built['dayMenu']['sideSalads'])->toHaveCount(2)
        ->and($built['dayMenu']['desserts'])->toHaveCount(2)
        ->and($built['dayMenu']['soup'])->toHaveCount(2);
});
