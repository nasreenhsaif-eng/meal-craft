<?php

use App\Enums\MealPlanSchemaType;
use App\Enums\MealPlanSlotType;
use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Models\CustomerProfile;
use App\Models\Ingredient;
use App\Models\Meal;
use App\Models\MealPlan;
use App\Models\MealPlanDayMeal;
use App\Models\User;

test('day 6 scheduled mains keep authored calorie tabs when a one-size side salad shares the main carousel', function () {
    $user = User::factory()->customer()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
        'protein_percentage' => 35,
        'carb_percentage' => 35,
        'fat_percentage' => 30,
    ]);

    $ingredient = Ingredient::factory()->create([
        'name' => 'Day Six Protein',
        'calories' => 120,
        'protein' => 18,
        'carbs' => 4,
        'fat' => 4,
        'usda_food_category' => 'Proteins',
    ]);

    $breakfast = Meal::factory()->tiers()->create([
        'name' => 'Gouda & Spinach Scramble',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 300,
        'total_protein' => 22,
        'total_carbs' => 8,
        'total_fat' => 18,
    ]);
    $breakfast->ingredients()->attach($ingredient->id, ['amount_grams' => 140]);
    $breakfastTier = $breakfast->calorieTiers()->create([
        'calorie_tier' => 300,
        'designed_calories' => 300,
        'total_calories' => 300,
        'total_protein' => 22,
        'total_carbs' => 8,
        'total_fat' => 18,
        'nutrition' => ['calories' => 300, 'protein' => 22, 'carbs' => 8, 'fat' => 18],
    ]);
    $breakfastTier->ingredients()->attach($ingredient->id, ['amount_grams' => 140]);

    $eggplantStew = Meal::factory()->tiers()->create([
        'name' => 'Eggplant Beef Stew Quinoa Bread',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 720,
        'total_protein' => 42,
        'total_carbs' => 58,
        'total_fat' => 28,
    ]);
    $eggplantStew->ingredients()->attach($ingredient->id, ['amount_grams' => 260]);
    $eggplantTier = $eggplantStew->calorieTiers()->create([
        'calorie_tier' => 400,
        'designed_calories' => 400,
        'total_calories' => 400,
        'total_protein' => 36,
        'total_carbs' => 32,
        'total_fat' => 14,
        'nutrition' => ['calories' => 400, 'protein' => 36, 'carbs' => 32, 'fat' => 14],
    ]);
    $eggplantTier->ingredients()->attach($ingredient->id, ['amount_grams' => 180]);

    $chickenLiver = Meal::factory()->tiers()->create([
        'name' => 'Peri Peri Chicken Liver w Zucchini Bread',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 680,
        'total_protein' => 48,
        'total_carbs' => 40,
        'total_fat' => 26,
    ]);
    $chickenLiver->ingredients()->attach($ingredient->id, ['amount_grams' => 240]);
    $liverTier = $chickenLiver->calorieTiers()->create([
        'calorie_tier' => 400,
        'designed_calories' => 400,
        'total_calories' => 400,
        'total_protein' => 40,
        'total_carbs' => 24,
        'total_fat' => 16,
        'nutrition' => ['calories' => 400, 'protein' => 40, 'carbs' => 24, 'fat' => 16],
    ]);
    $liverTier->ingredients()->attach($ingredient->id, ['amount_grams' => 170]);

    $sideSalad = Meal::factory()->tiers()->create([
        'name' => 'Spiced Cauliflower Chickpea Salad',
        'meal_type' => MealType::Salad,
        'category' => RecipeCategory::SideSalad,
        'total_calories' => 140,
        'total_protein' => 6,
        'total_carbs' => 16,
        'total_fat' => 6,
    ]);
    $sideSalad->ingredients()->attach($ingredient->id, ['amount_grams' => 90]);

    $plan = MealPlan::query()->create([
        'name' => 'Day Six Library Plate Production Plan',
        'goal' => 'Customer production schedule',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => 'balanced',
        'published_starts_on' => now()->toDateString(),
        'published_ends_on' => now()->addDays(6)->toDateString(),
        'default_day_selections' => [
            6 => [
                'meals' => [$eggplantStew->id, $chickenLiver->id],
            ],
        ],
    ]);

    foreach ([
        [MealPlanSlotType::Breakfast, 1, $breakfast],
        [MealPlanSlotType::Main, 1, $eggplantStew],
        [MealPlanSlotType::Main, 5, $chickenLiver],
        [MealPlanSlotType::Main, 6, $sideSalad],
    ] as [$slotType, $slotIndex, $meal]) {
        MealPlanDayMeal::query()->create([
            'meal_plan_id' => $plan->id,
            'meal_id' => $meal->id,
            'day_number' => 6,
            'slot_type' => $slotType->value,
            'slot_index' => $slotIndex,
            'is_option_b' => false,
        ]);
    }

    config(['customer_nutrition.production_meal_plan_id' => $plan->id]);

    $response = $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full&day_of_week=6');

    $response->assertSuccessful();

    $daySixMeals = collect($response->json('scheduled_full_craft_by_weekday.6.meals'));
    $authoredStew = $daySixMeals->firstWhere('name', 'Eggplant Beef Stew Quinoa Bread');
    $authoredLiver = $daySixMeals->firstWhere('name', 'Peri Peri Chicken Liver w Zucchini Bread');
    $oneSizeSalad = $daySixMeals->firstWhere('name', 'Spiced Cauliflower Chickpea Salad');

    expect($authoredStew)->not->toBeNull()
        ->and($authoredStew['is_scaled'])->toBeFalse()
        ->and($authoredStew['library_calorie_tier'])->toBe(400)
        ->and((float) ($authoredStew['adapted_nutrition']['calories'] ?? 0))->toBe(400.0)
        ->and((float) ($authoredStew['scaling_multiplier'] ?? 0))->toBe(1.0)
        ->and($authoredLiver)->not->toBeNull()
        ->and($authoredLiver['is_scaled'])->toBeFalse()
        ->and($authoredLiver['library_calorie_tier'])->toBe(400)
        ->and((float) ($authoredLiver['adapted_nutrition']['calories'] ?? 0))->toBe(400.0)
        ->and((float) ($authoredLiver['scaling_multiplier'] ?? 0))->toBe(1.0)
        ->and($oneSizeSalad)->not->toBeNull()
        ->and($oneSizeSalad['is_scaled'])->toBeFalse()
        ->and($oneSizeSalad['library_calorie_tier'] ?? null)->toBeNull()
        ->and((float) ($oneSizeSalad['scaling_multiplier'] ?? 0))->toBe(1.0)
        ->and((float) ($oneSizeSalad['adapted_nutrition']['calories'] ?? 0))->toBeGreaterThan(0.0);
});
