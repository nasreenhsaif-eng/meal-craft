<?php

use App\Enums\MealPlanLibraryCategory;
use App\Enums\MealPlanSchemaType;
use App\Enums\MealPlanSlotType;
use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Models\CustomerProfile;
use App\Models\Meal;
use App\Models\MealCalorieTier;
use App\Models\MealPlan;
use App\Models\User;
use App\Services\KetobioticWeeklyMealPlanBuilder;

test('ketobiotic adapted menu returns both scheduled soup options for each day', function (): void {
    $user = User::factory()->customer()->create();
    CustomerProfile::factory()->create([
        'user_id' => $user->id,
        'diet_protocol' => 'ketobiotic',
        'daily_calorie_target' => 1500,
        'protein_percentage' => 20,
        'carb_percentage' => 10,
        'fat_percentage' => 70,
    ]);

    $plan = MealPlan::query()->create([
        'name' => KetobioticWeeklyMealPlanBuilder::PLAN_NAME,
        'goal' => 'Ketobiotic weekly protocol',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => MealPlanLibraryCategory::Ketobiotic,
    ]);

    $breakfast = Meal::factory()->tiers()->create([
        'name' => 'Gouda & Spinach Scramble',
        'category' => RecipeCategory::Breakfast,
        'meal_type' => MealType::Breakfast,
        'total_calories' => 300,
    ]);
    $main = Meal::factory()->tiers()->create([
        'name' => 'Grilled Chicken Chimichurri',
        'category' => RecipeCategory::Meal,
        'meal_type' => MealType::Main,
        'total_calories' => 400,
    ]);
    $rotating = Meal::factory()->tiers()->create([
        'name' => 'Cauliflower Ginger Soup',
        'category' => RecipeCategory::Soup,
        'meal_type' => MealType::Soup,
        'total_calories' => 141,
    ]);
    $broth = Meal::factory()->tiers()->create([
        'name' => 'Bone Broth Cup',
        'category' => RecipeCategory::Soup,
        'meal_type' => MealType::Soup,
        'total_calories' => 85,
    ]);

    foreach (range(1, 7) as $day) {
        $plan->dayMeals()->create([
            'meal_id' => $breakfast->id,
            'day_number' => $day,
            'slot_type' => MealPlanSlotType::Breakfast,
            'slot_index' => 1,
            'is_option_b' => false,
        ]);
        $plan->dayMeals()->create([
            'meal_id' => $main->id,
            'day_number' => $day,
            'slot_type' => MealPlanSlotType::Main,
            'slot_index' => 1,
            'is_option_b' => false,
        ]);
        $plan->dayMeals()->create([
            'meal_id' => $rotating->id,
            'day_number' => $day,
            'slot_type' => MealPlanSlotType::Soup,
            'slot_index' => 1,
            'is_option_b' => false,
        ]);
        $plan->dayMeals()->create([
            'meal_id' => $broth->id,
            'day_number' => $day,
            'slot_type' => MealPlanSlotType::Soup,
            'slot_index' => 2,
            'is_option_b' => false,
        ]);
    }

    $response = $this->actingAs($user)
        ->getJson('/api/menu/adapted?craft_key=full&include_soup=1&selected_fixed_slots[]=soup')
        ->assertOk()
        ->assertJsonPath('production_meal_plan_id', $plan->id);

    foreach (range(1, 7) as $day) {
        $soups = $response->json("scheduled_soups_by_weekday.{$day}") ?? [];
        $fullCraftSoups = $response->json("scheduled_full_craft_by_weekday.{$day}.soup") ?? [];

        expect($soups)->toHaveCount(2)
            ->and(collect($soups)->pluck('id')->all())->toBe([$rotating->id, $broth->id])
            ->and($fullCraftSoups)->toHaveCount(2)
            ->and(collect($fullCraftSoups)->pluck('id')->all())->toBe([$rotating->id, $broth->id]);
    }
});

test('library tier preview keeps both soup options at 1500', function (): void {
    $user = User::factory()->create();

    $plan = MealPlan::query()->create([
        'name' => KetobioticWeeklyMealPlanBuilder::PLAN_NAME,
        'goal' => 'Ketobiotic weekly protocol',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => MealPlanLibraryCategory::Ketobiotic,
    ]);

    $breakfast = Meal::factory()->tiers()->create([
        'name' => 'Gouda & Spinach Scramble',
        'category' => RecipeCategory::Breakfast,
        'meal_type' => MealType::Breakfast,
        'total_calories' => 300,
    ]);
    MealCalorieTier::query()->create([
        'meal_id' => $breakfast->id,
        'calorie_tier' => 300,
        'designed_calories' => 300,
        'total_calories' => 300,
        'total_protein' => 20,
        'total_carbs' => 6,
        'total_fat' => 22,
        'nutrition' => ['calories' => 300, 'protein' => 20, 'carbs' => 6, 'fat' => 22],
    ]);

    $rotating = Meal::factory()->tiers()->create([
        'name' => 'Cauliflower Ginger Soup',
        'category' => RecipeCategory::Soup,
        'meal_type' => MealType::Soup,
        'total_calories' => 141,
    ]);
    $broth = Meal::factory()->tiers()->create([
        'name' => 'Bone Broth Cup',
        'category' => RecipeCategory::Soup,
        'meal_type' => MealType::Soup,
        'total_calories' => 85,
    ]);

    $plan->dayMeals()->create([
        'meal_id' => $breakfast->id,
        'day_number' => 1,
        'slot_type' => MealPlanSlotType::Breakfast,
        'slot_index' => 1,
        'is_option_b' => false,
    ]);
    $plan->dayMeals()->create([
        'meal_id' => $rotating->id,
        'day_number' => 1,
        'slot_type' => MealPlanSlotType::Soup,
        'slot_index' => 1,
        'is_option_b' => false,
    ]);
    $plan->dayMeals()->create([
        'meal_id' => $broth->id,
        'day_number' => 1,
        'slot_type' => MealPlanSlotType::Soup,
        'slot_index' => 2,
        'is_option_b' => false,
    ]);

    $preview = $this->actingAs($user)
        ->getJson(route('admin.meal-plan-library.tier-preview', [
            'mealPlan' => $plan,
            'plan_tier' => 1500,
        ]))
        ->assertOk()
        ->json('days.0.categories.soup');

    expect($preview)->toHaveCount(2)
        ->and(collect($preview)->pluck('title')->all())->toBe(['Cauliflower Ginger Soup', 'Bone Broth Cup']);
});
