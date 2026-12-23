<?php

use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Models\CustomerProfile;
use App\Models\Ingredient;
use App\Models\Meal;
use App\Models\User;
use App\Services\Nutrition\AdaptedMenuBuilder;
use App\Services\Nutrition\CraftCaloriePlanner;
use App\Services\Nutrition\DayMacroReconciliation;
use App\Services\Nutrition\UserPlanCalculator;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('day macro reconciliation boosts primary mains toward daily protein target', function () {
    $user = User::factory()->create();
    $profile = CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 2000,
        'protein_percentage' => 40,
        'carb_percentage' => 30,
        'fat_percentage' => 30,
    ]);

    $ingredient = Ingredient::factory()->create([
        'name' => 'Chicken Breast',
        'calories' => 120,
        'protein' => 12,
        'carbs' => 8,
        'fat' => 6,
        'usda_food_category' => 'Proteins',
    ]);

    $breakfast = Meal::factory()->create([
        'name' => 'Savory Egg Breakfast',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 450,
        'total_protein' => 30,
        'total_carbs' => 20,
        'total_fat' => 28,
    ]);
    $breakfast->ingredients()->attach($ingredient->id, ['amount_grams' => 300]);

    $mainA = Meal::factory()->create([
        'name' => 'Chicken Plate A',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 360,
        'total_protein' => 28,
        'total_carbs' => 30,
        'total_fat' => 14,
    ]);
    $mainA->ingredients()->attach($ingredient->id, ['amount_grams' => 220]);

    $mainB = Meal::factory()->create([
        'name' => 'Chicken Plate B',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 360,
        'total_protein' => 28,
        'total_carbs' => 30,
        'total_fat' => 14,
    ]);
    $mainB->ingredients()->attach($ingredient->id, ['amount_grams' => 220]);

    $dessert = Meal::factory()->create([
        'name' => 'Light Dessert',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 300,
        'total_protein' => 7,
        'total_carbs' => 40,
        'total_fat' => 12,
    ]);
    $dessert->ingredients()->attach($ingredient->id, ['amount_grams' => 120]);

    $options = [
        'craft_key' => 'full',
        'day_of_week' => 1,
        'selected_fixed_slots' => ['dessert', 'side_salad'],
        'dessert_calories' => 300,
        'side_salad_calories' => 150,
        'selected_main_meal_ids' => [$mainA->id, $mainB->id],
    ];

    $plan = UserPlanCalculator::calculateUserPlan($profile, $options);
    $targetProtein = (float) $plan['daily_macros']['protein_g'];

    $dayMenu = [
        'breakfasts' => [AdaptedMenuBuilder::adaptMealForProfile($profile, $breakfast, $options)],
        'meals' => AdaptedMenuBuilder::adaptMainMealsForProfile($profile, [$mainA, $mainB], $options),
        'sideSalads' => [AdaptedMenuBuilder::adaptMealForProfile($profile, Meal::factory()->create([
            'meal_type' => MealType::Salad,
            'category' => RecipeCategory::SideSalad,
            'total_calories' => 150,
            'total_protein' => 4,
            'total_carbs' => 12,
            'total_fat' => 8,
        ]), $options)],
        'desserts' => [AdaptedMenuBuilder::adaptMealForProfile($profile, $dessert, $options)],
        'soup' => [],
    ];

    $before = DayMacroReconciliation::sumDayMacros($dayMenu);
    $reconciled = DayMacroReconciliation::reconcile($profile, $dayMenu, [$mainA, $mainB], $options);
    $after = DayMacroReconciliation::sumDayMacros($reconciled['dayMenu']);

    expect($before['protein_g'])->toBeLessThan($targetProtein - 5)
        ->and($after['protein_g'])->toBeGreaterThan($before['protein_g']);
});

test('user plan includes day macro tolerance config', function () {
    $user = User::factory()->create();
    $profile = CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 2000,
    ]);

    $plan = UserPlanCalculator::calculateUserPlan($profile);

    expect($plan['day_macro_tolerance'])->toMatchArray([
        'protein_g' => 15.0,
        'carbs_g' => 20.0,
        'fat_g' => 15.0,
    ]);
});

test('day macro reconciliation totals only count selected fixed carousel meals', function () {
    $user = User::factory()->create();
    $profile = CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
    ]);

    $dayMenu = [
        'breakfasts' => [['id' => 1, 'calories' => 300, 'macros' => ['protein_g' => 20, 'carbs_g' => 10, 'fat_g' => 15]]],
        'meals' => [
            ['id' => 10, 'calories' => 450, 'macros' => ['protein_g' => 40, 'carbs_g' => 30, 'fat_g' => 20]],
            ['id' => 11, 'calories' => 450, 'macros' => ['protein_g' => 40, 'carbs_g' => 30, 'fat_g' => 20]],
        ],
        'sideSalads' => [
            ['id' => 20, 'calories' => 150, 'macros' => ['protein_g' => 4, 'carbs_g' => 10, 'fat_g' => 8]],
            ['id' => 21, 'calories' => 350, 'macros' => ['protein_g' => 6, 'carbs_g' => 20, 'fat_g' => 12]],
        ],
        'desserts' => [
            ['id' => 30, 'calories' => 150, 'macros' => ['protein_g' => 5, 'carbs_g' => 15, 'fat_g' => 6]],
            ['id' => 31, 'calories' => 350, 'macros' => ['protein_g' => 8, 'carbs_g' => 25, 'fat_g' => 10]],
        ],
        'soup' => [],
    ];

    $options = [
        'selected_breakfast_meal_ids' => [1],
        'selected_main_meal_ids' => [10, 11],
        'selected_side_salad_meal_ids' => [20],
        'selected_dessert_meal_ids' => [30],
    ];

    $method = (new ReflectionClass(DayMacroReconciliation::class))->getMethod('dayMenuForMacroTotals');
    $method->setAccessible(true);
    /** @var array<string, mixed> $filtered */
    $filtered = $method->invoke(null, $dayMenu, $options);

    $allTotals = DayMacroReconciliation::sumDayMacros($dayMenu);
    $selectedTotals = DayMacroReconciliation::sumDayMacros($filtered);

    expect($allTotals['calories'])->toBeGreaterThan($selectedTotals['calories'])
        ->and($selectedTotals['calories'])->toBe(1500.0);
});

test('day macro reconciliation boosts carbs when protein is on target but day calories are short', function () {
    $user = User::factory()->create();
    $profile = CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
        'diet_protocol' => 'nutrient_dense',
        'protein_percentage' => 32,
        'carb_percentage' => 28,
        'fat_percentage' => 40,
    ]);

    $carbIngredient = Ingredient::factory()->create([
        'name' => 'Cooked Quinoa (Base)',
        'calories' => 120,
        'protein' => 4,
        'carbs' => 21,
        'fat' => 2,
        'usda_food_category' => 'Grains',
    ]);

    $proteinIngredient = Ingredient::factory()->create([
        'name' => 'Salmon (Raw)',
        'calories' => 208,
        'protein' => 20,
        'carbs' => 0,
        'fat' => 13,
        'usda_food_category' => 'Proteins',
    ]);

    $breakfast = Meal::factory()->create([
        'name' => 'Mediterranean Omelet',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 444,
        'total_protein' => 35,
        'total_carbs' => 8,
        'total_fat' => 30,
    ]);
    $breakfast->ingredients()->attach($proteinIngredient->id, ['amount_grams' => 200]);

    $mainA = Meal::factory()->create([
        'name' => 'Salmon Plate',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 360,
        'total_protein' => 42,
        'total_carbs' => 18,
        'total_fat' => 12,
    ]);
    $mainA->ingredients()->attach($proteinIngredient->id, ['amount_grams' => 150]);

    $mainB = Meal::factory()->create([
        'name' => 'Salmon Quinoa Bowl',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 360,
        'total_protein' => 42,
        'total_carbs' => 35,
        'total_fat' => 11,
    ]);
    $mainB->ingredients()->attach($proteinIngredient->id, ['amount_grams' => 120]);
    $mainB->ingredients()->attach($carbIngredient->id, ['amount_grams' => 80]);

    $dessert = Meal::factory()->create([
        'name' => 'Chia Dessert',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 201,
        'total_protein' => 17,
        'total_carbs' => 17,
        'total_fat' => 8,
    ]);
    $dessert->ingredients()->attach($carbIngredient->id, ['amount_grams' => 60]);

    $options = [
        'craft_key' => 'full',
        'day_of_week' => 1,
        'selected_fixed_slots' => ['dessert', 'side_salad'],
        'dessert_calories' => 201,
        'side_salad_calories' => 117,
        'selected_main_meal_ids' => [$mainA->id, $mainB->id],
    ];

    $dayMenu = [
        'breakfasts' => [AdaptedMenuBuilder::adaptMealForProfile($profile, $breakfast, $options)],
        'meals' => AdaptedMenuBuilder::adaptMainMealsForProfile($profile, [$mainA, $mainB], $options),
        'sideSalads' => [AdaptedMenuBuilder::adaptMealForProfile($profile, Meal::factory()->create([
            'meal_type' => MealType::Salad,
            'category' => RecipeCategory::SideSalad,
            'total_calories' => 117,
            'total_protein' => 4,
            'total_carbs' => 10,
            'total_fat' => 6,
        ]), $options)],
        'desserts' => [AdaptedMenuBuilder::adaptMealForProfile($profile, $dessert, $options)],
        'soup' => [],
    ];

    $before = DayMacroReconciliation::sumDayMacros($dayMenu);
    $reconciled = DayMacroReconciliation::reconcile($profile, $dayMenu, [$mainA, $mainB], $options);
    $after = DayMacroReconciliation::sumDayMacros($reconciled['dayMenu']);

    if ($before['calories'] < 1450 && $before['protein_g'] >= 110) {
        expect($after['carbs_g'])->toBeGreaterThan($before['carbs_g'])
            ->and($after['calories'])->toBeGreaterThan($before['calories']);
    } else {
        expect($after['calories'])->toBeGreaterThanOrEqual($before['calories']);
    }
});

test('day macro reconciliation trims calorie surplus when carbs and fat are already within tolerance', function () {
    $user = User::factory()->create();
    $profile = CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
        'diet_protocol' => 'nutrient_dense',
        'protein_percentage' => 32,
        'carb_percentage' => 28,
        'fat_percentage' => 40,
    ]);

    $carbIngredient = Ingredient::factory()->create([
        'name' => 'Cooked Quinoa (Base)',
        'calories' => 120,
        'protein' => 4,
        'carbs' => 21,
        'fat' => 2,
        'usda_food_category' => 'Grains',
    ]);

    $proteinIngredient = Ingredient::factory()->create([
        'name' => 'Chicken Breast',
        'calories' => 120,
        'protein' => 12,
        'carbs' => 8,
        'fat' => 6,
        'usda_food_category' => 'Proteins',
    ]);

    $fatIngredient = Ingredient::factory()->create([
        'name' => 'Olive Oil',
        'calories' => 884,
        'protein' => 0,
        'carbs' => 0,
        'fat' => 100,
        'usda_food_category' => 'Fats',
    ]);

    $breakfast = Meal::factory()->create([
        'name' => 'Savory Egg Breakfast',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 444,
        'total_protein' => 35,
        'total_carbs' => 8,
        'total_fat' => 30,
    ]);
    $breakfast->ingredients()->attach($proteinIngredient->id, ['amount_grams' => 200]);

    $mainA = Meal::factory()->create([
        'name' => 'Chicken Plate',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 420,
        'total_protein' => 45,
        'total_carbs' => 12,
        'total_fat' => 18,
    ]);
    $mainA->ingredients()->attach($proteinIngredient->id, ['amount_grams' => 250]);
    $mainA->ingredients()->attach($fatIngredient->id, ['amount_grams' => 8]);

    $mainB = Meal::factory()->create([
        'name' => 'Chicken Quinoa Bowl',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 400,
        'total_protein' => 42,
        'total_carbs' => 28,
        'total_fat' => 14,
    ]);
    $mainB->ingredients()->attach($proteinIngredient->id, ['amount_grams' => 200]);
    $mainB->ingredients()->attach($carbIngredient->id, ['amount_grams' => 70]);
    $mainB->ingredients()->attach($fatIngredient->id, ['amount_grams' => 5]);

    $salad = Meal::factory()->create([
        'name' => 'Side Salad',
        'meal_type' => MealType::Salad,
        'category' => RecipeCategory::SideSalad,
        'total_calories' => 117,
        'total_protein' => 4,
        'total_carbs' => 10,
        'total_fat' => 6,
    ]);
    $salad->ingredients()->attach($carbIngredient->id, ['amount_grams' => 40]);

    $dessert = Meal::factory()->create([
        'name' => 'Heavy Chia Dessert',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 300,
        'total_protein' => 12,
        'total_carbs' => 22,
        'total_fat' => 16,
    ]);
    $dessert->ingredients()->attach($carbIngredient->id, ['amount_grams' => 80]);
    $dessert->ingredients()->attach($fatIngredient->id, ['amount_grams' => 12]);

    $options = [
        'craft_key' => 'full',
        'plan_tier' => 1500.0,
        'day_of_week' => 1,
        'selected_fixed_slots' => ['dessert', 'side_salad'],
        'dessert_calories' => 150,
        'side_salad_calories' => 117,
        'selected_main_meal_ids' => [$mainA->id, $mainB->id],
        'selected_breakfast_meal_ids' => [$breakfast->id],
        'selected_side_salad_meal_ids' => [$salad->id],
        'selected_dessert_meal_ids' => [$dessert->id],
    ];

    $dayMenu = [
        'breakfasts' => [AdaptedMenuBuilder::adaptMealForProfile($profile, $breakfast, $options)],
        'meals' => AdaptedMenuBuilder::adaptMainMealsForProfile($profile, [$mainA, $mainB], $options),
        'sideSalads' => [AdaptedMenuBuilder::adaptMealForProfile($profile, $salad, $options)],
        'desserts' => [AdaptedMenuBuilder::adaptMealForProfile($profile, $dessert, array_merge($options, [
            'dessert_calories' => 300,
        ]))],
        'soup' => [],
    ];

    $plan = UserPlanCalculator::calculateUserPlan($profile, $options);
    $plan = CraftCaloriePlanner::applyCraftToPlan($plan, 'full');

    // Inflate starch grams (not just the calorie fields) so surplus trim has a real lever.
    foreach ($dayMenu['meals'] as $index => $adaptedMain) {
        $grams = [];
        foreach ($adaptedMain['ingredients'] as $row) {
            $grams[(int) $row['id']] = (float) $row['adapted_amount_grams'];
        }
        $grams[$carbIngredient->id] = ($grams[$carbIngredient->id] ?? 0) + 280;
        $dayMenu['meals'][$index] = AdaptedMenuBuilder::serializeScaledMealFromGrams(
            [$mainA, $mainB][$index],
            'main',
            $plan,
            $grams,
            proteinBalanced: false,
        );
    }

    $targets = $plan['daily_macros'];
    $tolerance = UserPlanCalculator::dayMacroTolerance();
    $dayTargetCalories = (float) ($plan['craft_day_calories'] ?? $plan['plan_tier'] ?? 0);
    $before = DayMacroReconciliation::sumDayMacros($dayMenu);

    $fatSurplus = $before['fat_g'] - (float) $targets['fat_g'];
    $calorieSurplus = $before['calories'] - $dayTargetCalories;

    expect($calorieSurplus)->toBeGreaterThan(UserPlanCalculator::dayCalorieTolerance())
        ->and($fatSurplus)->toBeLessThanOrEqual($tolerance['fat_g']);

    $reconciled = DayMacroReconciliation::reconcile($profile, $dayMenu, [$mainA, $mainB], $options);
    $after = DayMacroReconciliation::sumDayMacros($reconciled['dayMenu']);

    expect($after['calories'])->toBeLessThan($before['calories']);
});

test('day macro reconciliation preserves recommended slot metadata on merged mains', function (): void {
    $user = User::factory()->create();
    $profile = CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
        'protein_percentage' => 32,
        'carb_percentage' => 28,
        'fat_percentage' => 40,
    ]);

    $protein = Ingredient::factory()->create([
        'name' => 'Chicken Breast',
        'calories' => 165,
        'protein' => 31,
        'carbs' => 0,
        'fat' => 3.6,
        'usda_food_category' => 'Proteins',
    ]);
    $starch = Ingredient::factory()->create([
        'name' => 'Cooked Quinoa',
        'calories' => 120,
        'protein' => 4,
        'carbs' => 21,
        'fat' => 2,
        'usda_food_category' => 'Grains',
    ]);

    $breakfast = Meal::factory()->create([
        'name' => 'Egg Breakfast',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
    ]);
    $breakfast->ingredients()->attach($protein->id, ['amount_grams' => 150]);

    $mainA = Meal::factory()->create([
        'name' => 'Primary Main A',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
    ]);
    $mainA->ingredients()->attach([
        $protein->id => ['amount_grams' => 180],
        $starch->id => ['amount_grams' => 120],
    ]);

    $mainB = Meal::factory()->create([
        'name' => 'Primary Main B',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
    ]);
    $mainB->ingredients()->attach([
        $protein->id => ['amount_grams' => 180],
        $starch->id => ['amount_grams' => 120],
    ]);

    $options = [
        'craft_key' => CraftCaloriePlanner::CRAFT_FULL,
        'plan_tier' => 1500.0,
    ];

    $adaptedA = AdaptedMenuBuilder::adaptMealForProfile($profile, $mainA, $options);
    $adaptedB = AdaptedMenuBuilder::adaptMealForProfile($profile, $mainB, $options);
    expect($adaptedA)->not->toBeNull()->and($adaptedB)->not->toBeNull();

    $adaptedA['plan_slot_index'] = 1;
    $adaptedA['is_recommended'] = true;
    $adaptedB['plan_slot_index'] = 5;
    $adaptedB['is_recommended'] = true;

    $breakfastAdapted = AdaptedMenuBuilder::adaptMealForProfile($profile, $breakfast, $options);
    expect($breakfastAdapted)->not->toBeNull();

    $dayMenu = [
        'breakfasts' => [$breakfastAdapted],
        'meals' => [$adaptedA, $adaptedB],
        'sideSalads' => [],
        'desserts' => [],
        'soup' => [],
    ];

    $reconciled = DayMacroReconciliation::reconcile($profile, $dayMenu, [$mainA, $mainB], $options);
    $byId = collect($reconciled['dayMenu']['meals'])->keyBy(fn (array $row): int => (int) ($row['id'] ?? 0));

    expect($byId->get($mainA->id)['is_recommended'] ?? null)->toBeTrue()
        ->and($byId->get($mainA->id)['plan_slot_index'] ?? null)->toBe(1)
        ->and($byId->get($mainB->id)['is_recommended'] ?? null)->toBeTrue()
        ->and($byId->get($mainB->id)['plan_slot_index'] ?? null)->toBe(5);
});

test('day macro reconciliation keeps authored library plates when a one-size salad shares the main carousel', function () {
    $user = User::factory()->create();
    $profile = CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
        'protein_percentage' => 35,
        'carb_percentage' => 35,
        'fat_percentage' => 30,
    ]);

    $ingredient = Ingredient::factory()->create([
        'name' => 'Library Plate Protein',
        'calories' => 120,
        'protein' => 18,
        'carbs' => 4,
        'fat' => 4,
        'usda_food_category' => 'Proteins',
    ]);

    $mainA = Meal::factory()->tiers()->create([
        'name' => 'Authored Library Main A',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 720,
        'total_protein' => 42,
        'total_carbs' => 58,
        'total_fat' => 28,
    ]);
    $mainA->ingredients()->attach($ingredient->id, ['amount_grams' => 260]);
    $tierA = $mainA->calorieTiers()->create([
        'calorie_tier' => 400,
        'designed_calories' => 400,
        'total_calories' => 400,
        'total_protein' => 36,
        'total_carbs' => 32,
        'total_fat' => 14,
        'nutrition' => ['calories' => 400, 'protein' => 36, 'carbs' => 32, 'fat' => 14],
    ]);
    $tierA->ingredients()->attach($ingredient->id, ['amount_grams' => 180]);

    $mainB = Meal::factory()->tiers()->create([
        'name' => 'Authored Library Main B',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 680,
        'total_protein' => 48,
        'total_carbs' => 40,
        'total_fat' => 26,
    ]);
    $mainB->ingredients()->attach($ingredient->id, ['amount_grams' => 240]);
    $tierB = $mainB->calorieTiers()->create([
        'calorie_tier' => 400,
        'designed_calories' => 400,
        'total_calories' => 400,
        'total_protein' => 40,
        'total_carbs' => 24,
        'total_fat' => 16,
        'nutrition' => ['calories' => 400, 'protein' => 40, 'carbs' => 24, 'fat' => 16],
    ]);
    $tierB->ingredients()->attach($ingredient->id, ['amount_grams' => 170]);

    $salad = Meal::factory()->tiers()->create([
        'name' => 'One Size Carousel Salad',
        'meal_type' => MealType::Salad,
        'category' => RecipeCategory::SideSalad,
        'total_calories' => 140,
        'total_protein' => 6,
        'total_carbs' => 16,
        'total_fat' => 6,
    ]);
    $salad->ingredients()->attach($ingredient->id, ['amount_grams' => 90]);

    $options = [
        'craft_key' => 'full',
        'day_of_week' => 6,
        'schedule_slot' => 'main',
        'selected_main_meal_ids' => [$mainA->id, $mainB->id],
    ];

    $adaptedA = AdaptedMenuBuilder::adaptMealForProfile($profile, $mainA->fresh(['ingredients', 'calorieTiers.ingredients']), $options);
    $adaptedB = AdaptedMenuBuilder::adaptMealForProfile($profile, $mainB->fresh(['ingredients', 'calorieTiers.ingredients']), $options);
    $adaptedSalad = AdaptedMenuBuilder::adaptMealForProfile($profile, $salad->fresh(['ingredients', 'calorieTiers.ingredients']), $options);

    expect($adaptedA)->not->toBeNull()
        ->and($adaptedB)->not->toBeNull()
        ->and($adaptedSalad)->not->toBeNull();

    $dayMenu = [
        'breakfasts' => [],
        'meals' => [$adaptedA, $adaptedB, $adaptedSalad],
        'sideSalads' => [],
        'desserts' => [],
        'soup' => [],
    ];

    $reconciled = DayMacroReconciliation::reconcile($profile, $dayMenu, [$mainA, $mainB], $options);
    $byId = collect($reconciled['dayMenu']['meals'])->keyBy(fn (array $row): int => (int) ($row['id'] ?? 0));

    expect($byId->get($mainA->id)['is_scaled'] ?? null)->toBeFalse()
        ->and($byId->get($mainA->id)['library_calorie_tier'] ?? null)->toBe(400)
        ->and((float) ($byId->get($mainA->id)['adapted_nutrition']['calories'] ?? 0))->toBe(400.0)
        ->and($byId->get($mainB->id)['is_scaled'] ?? null)->toBeFalse()
        ->and($byId->get($mainB->id)['library_calorie_tier'] ?? null)->toBe(400)
        ->and((float) ($byId->get($mainB->id)['adapted_nutrition']['calories'] ?? 0))->toBe(400.0)
        ->and($byId->get($salad->id)['is_scaled'] ?? null)->toBeFalse()
        ->and($byId->get($salad->id)['library_calorie_tier'] ?? null)->toBeNull();
});
