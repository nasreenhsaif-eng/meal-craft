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
use App\Services\Nutrition\UserPlanCalculator;

test('guests cannot post onboarding', function () {
    $this->postJson('/api/onboarding', [])->assertUnauthorized();
});

test('guests cannot fetch adapted menu', function () {
    $this->getJson('/api/menu/adapted')->assertUnauthorized();
});

test('authenticated user can complete onboarding and receive a plan', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->postJson('/api/onboarding', [
        'weight_kg' => 80,
        'height_cm' => 180,
        'age' => 30,
        'sex' => 'male',
        'activity_level' => 'moderate',
        'macro_split_style' => 'high_protein',
    ]);

    $response->assertCreated()
        ->assertJsonPath('profile.macro_split_style', 'high_protein')
        ->assertJsonPath('plan.fixed.calories', 300)
        ->assertJsonStructure([
            'plan' => [
                'scaling_multiplier',
                'remaining' => ['calories', 'macros'],
            ],
        ]);

    $this->assertDatabaseHas('customer_profiles', [
        'user_id' => $user->id,
        'protein_percentage' => 45.0,
        'carb_percentage' => 25.0,
        'fat_percentage' => 30.0,
    ]);
});

test('adapted menu requires a calorie target on the customer profile', function () {
    $user = User::factory()->customer()->create();

    $this->actingAs($user)
        ->getJson('/api/menu/adapted')
        ->assertUnprocessable();
});

test('adapted menu auto provisions a preview profile for admin staff without one', function () {
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->getJson('/api/menu/adapted')
        ->assertSuccessful()
        ->assertJsonPath('daily_calorie_target', 2000);

    expect($admin->fresh()->customerProfile?->daily_calorie_target)->toBe(2000);
});

test('adapted menu ignores plan_tier query and keeps the stored daily target', function () {
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->getJson('/api/menu/adapted?plan_tier=1500')
        ->assertSuccessful()
        ->assertJsonPath('plan.plan_tier', 2000)
        ->assertJsonPath('daily_calorie_target', 2000);

    expect($admin->fresh()->customerProfile?->daily_calorie_target)->toBe(2000);
});

test('customers cannot override plan tier via adapted menu query', function () {
    $user = User::factory()->customer()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 2000,
    ]);

    $this->actingAs($user)
        ->getJson('/api/menu/adapted?plan_tier=1250')
        ->assertSuccessful()
        ->assertJsonPath('plan.plan_tier', 2000);

    expect($user->fresh()->customerProfile?->daily_calorie_target)->toBe(2000);
});

test('selected fixed slots keep explicit tier slot targets and day total at tier', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1250,
        'protein_percentage' => 40,
        'carb_percentage' => 30,
        'fat_percentage' => 30,
    ]);

    $withSideAndSoup = UserPlanCalculator::calculateUserPlan($user->customerProfile, [
        'selected_fixed_slots' => ['side_salad', 'soup'],
        'side_salad_calories' => 220,
        'soup_calories' => 107,
    ]);

    expect($withSideAndSoup['day_total_calories'])->toBe(1250.0)
        ->and($withSideAndSoup['scalable_slot_targets']['breakfast']['calories'])->toBe(300.0)
        ->and($withSideAndSoup['scalable_slot_targets']['main_each']['calories'])->toBe(311.5)
        ->and($withSideAndSoup['fixed_portion']['per_slot']['side_salad'])->toBe(220.0)
        ->and($withSideAndSoup['fixed_portion']['per_slot']['soup'])->toBe(107.0);
});

test('adapted menu is available during onboarding when daily calorie target is set', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
        'onboarding_completed_at' => null,
    ]);

    $this->actingAs($user)
        ->getJson('/api/menu/adapted')
        ->assertSuccessful()
        ->assertJsonPath('plan.plan_tier', 1500);
});

test('adapted menu serves authored tiers plates for breakfast and main meals', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 2000,
        'protein_percentage' => 30,
        'carb_percentage' => 40,
        'fat_percentage' => 30,
    ]);

    $ingredient = Ingredient::factory()->create([
        'calories' => 100,
        'protein' => 10,
        'carbs' => 10,
        'fat' => 5,
    ]);

    $breakfast = Meal::factory()->tiers()->create([
        'name' => 'Test Breakfast',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 250,
        'total_protein' => 20,
        'total_carbs' => 25,
        'total_fat' => 8,
        'library_sort_order' => 1,
    ]);
    $breakfast->ingredients()->attach($ingredient->id, ['amount_grams' => 100]);
    $breakfastTier = $breakfast->calorieTiers()->create([
        'calorie_tier' => 500,
        'designed_calories' => 500,
        'total_calories' => 500,
        'total_protein' => 32,
        'total_carbs' => 10,
        'total_fat' => 36,
        'nutrition' => ['calories' => 500, 'protein' => 32, 'carbs' => 10, 'fat' => 36],
    ]);
    $breakfastTier->ingredients()->attach($ingredient->id, ['amount_grams' => 180]);

    $main = Meal::factory()->tiers()->create([
        'name' => 'Test Main',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 375,
        'total_protein' => 30,
        'total_carbs' => 35,
        'total_fat' => 12,
        'library_sort_order' => 2,
    ]);
    $main->ingredients()->attach($ingredient->id, ['amount_grams' => 150]);
    $mainTier = $main->calorieTiers()->create([
        'calorie_tier' => 600,
        'designed_calories' => 600,
        'total_calories' => 600,
        'total_protein' => 54,
        'total_carbs' => 30,
        'total_fat' => 22,
        'nutrition' => ['calories' => 600, 'protein' => 54, 'carbs' => 30, 'fat' => 22],
    ]);
    $mainTier->ingredients()->attach($ingredient->id, ['amount_grams' => 220]);

    $profile = CustomerProfile::query()->where('user_id', $user->id)->first();
    $plan = UserPlanCalculator::calculateUserPlan($profile);

    $response = $this->actingAs($user)->getJson('/api/menu/adapted');

    $response->assertSuccessful()
        ->assertJsonPath('plan.scaling_multiplier', $plan['scaling_multiplier']);

    $scalable = collect($response->json('scalable_meals'));
    $authoredBreakfast = $scalable->firstWhere('name', 'Test Breakfast');
    $authoredMain = $scalable->firstWhere('name', 'Test Main');
    $breakfastGrams = (float) (collect($authoredBreakfast['ingredients'] ?? [])->first()['adapted_amount_grams'] ?? 0);
    $mainGrams = (float) (collect($authoredMain['ingredients'] ?? [])->first()['adapted_amount_grams'] ?? 0);

    expect($authoredBreakfast)->not->toBeNull()
        ->and($authoredBreakfast['is_scaled'])->toBeFalse()
        ->and($authoredBreakfast['library_calorie_tier'])->toBe(500)
        ->and($breakfastGrams)->toBe(180.0)
        ->and($authoredMain)->not->toBeNull()
        ->and($authoredMain['is_scaled'])->toBeFalse()
        ->and($authoredMain['library_calorie_tier'])->toBe(600)
        ->and($mainGrams)->toBe(220.0);
});

test('adapted menu returns fixed portion meals with unscaled recipe nutrition', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
        'protein_percentage' => 30,
        'carb_percentage' => 40,
        'fat_percentage' => 30,
    ]);

    $salad = Meal::factory()->tiers()->create([
        'name' => 'Test Side Salad',
        'meal_type' => MealType::Salad,
        'category' => RecipeCategory::SideSalad,
        'total_calories' => 180,
        'total_protein' => 6,
        'total_carbs' => 12,
        'total_fat' => 10,
        'library_sort_order' => 3,
    ]);

    $response = $this->actingAs($user)->getJson('/api/menu/adapted');

    $response->assertSuccessful();

    $fixed = collect($response->json('fixed_portion_meals'));
    $sideSalad = $fixed->firstWhere('name', 'Test Side Salad');

    expect($sideSalad)->not->toBeNull()
        ->and($sideSalad['portion_behavior'])->toBe('fixed_portion')
        ->and($sideSalad['is_scaled'])->toBeFalse()
        ->and($sideSalad['scaling_multiplier'])->toEqual(1.0)
        ->and($sideSalad['counts_toward_core_tier'])->toBeTrue()
        ->and((float) $sideSalad['baseline_nutrition']['calories'])->toBe(180.0)
        ->and((float) $sideSalad['adapted_nutrition']['calories'])->toBe(180.0);
});

test('adapted menu lists chia dessert as fixed portion when high-cal dessert is selected', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
        'protein_percentage' => 30,
        'carb_percentage' => 40,
        'fat_percentage' => 30,
        'allergies' => [],
        'food_filters' => [],
    ]);

    $base = Ingredient::factory()->create([
        'name' => 'Greek Yogurt Chia Pudding (Base)',
        'calories' => 126,
        'protein' => 10.3,
        'carbs' => 13.1,
        'fat' => 4.1,
    ]);

    Meal::factory()->tiers()->create([
        'name' => 'Blueberry Walnut Chia Pudding',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 318,
        'library_sort_order' => 10,
    ]);

    Meal::factory()->tiers()->create([
        'name' => 'Blueberry Walnut Greek Yogurt Chia Pudding',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 201,
        'library_sort_order' => 11,
    ])->ingredients()->attach($base->id, ['amount_grams' => 150]);

    $response = $this->actingAs($user)->getJson(
        '/api/menu/adapted?craft_key=full'
        .'&selected_fixed_slots[]=side_salad&selected_fixed_slots[]=dessert'
        .'&dessert_calories=318&side_salad_calories=150&plan_tier=1500'
    );

    $response->assertSuccessful()
        ->assertJsonPath('plan.scalable_slot_targets.breakfast.calories', 300);

    expect((float) $response->json('plan.scalable_slot_targets.main_each.calories'))->toEqualWithDelta(400.0, 1.0)
        ->and((float) $response->json('plan.day_total_calories'))->toBe(1500.0);

    $chia = collect($response->json('fixed_portion_meals'))->firstWhere('name', 'Blueberry Walnut Greek Yogurt Chia Pudding');

    expect($chia)->not->toBeNull()
        ->and($chia['portion_behavior'])->toBe('fixed_portion')
        ->and($chia['is_scaled'])->toBeFalse()
        ->and((float) $chia['adapted_nutrition']['calories'])->toBeGreaterThanOrEqual(150.0);
});

test('adapted menu lists soups as fixed portions when soup is a selected fixed slot', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
        'protein_percentage' => 30,
        'carb_percentage' => 40,
        'fat_percentage' => 30,
    ]);

    Meal::factory()->tiers()->create([
        'name' => 'Test Soup',
        'meal_type' => MealType::Soup,
        'category' => RecipeCategory::Soup,
        'total_calories' => 140,
        'total_protein' => 8,
        'total_carbs' => 16,
        'total_fat' => 4,
        'library_sort_order' => 4,
    ]);

    $withoutSoup = $this->actingAs($user)->getJson('/api/menu/adapted');
    $withSoup = $this->actingAs($user)->getJson('/api/menu/adapted?include_soup=1&selected_fixed_slots[]=soup&selected_fixed_slots[]=dessert');

    $withoutSoup->assertSuccessful();
    $withSoup->assertSuccessful()
        ->assertJsonPath('include_soup', true)
        ->assertJsonPath('plan.include_soup', true)
        ->assertJsonPath('plan.day_total_calories', 1500)
        ->assertJsonPath('plan.scalable_slot_targets.breakfast.calories', 300);

    $soups = collect($withSoup->json('fixed_portion_meals'));
    $soup = $soups->firstWhere('name', 'Test Soup');

    expect($soup)->not->toBeNull()
        ->and($soup['portion_behavior'])->toBe('fixed_portion')
        ->and($soup['counts_toward_core_tier'])->toBeTrue()
        ->and((float) $soup['adapted_nutrition']['calories'])->toBe(140.0)
        ->and((float) $withoutSoup->json('plan.day_total_calories'))->toEqual(1500.0);
});

test('adapted menu exposes admin-scheduled soups per weekday from production meal plan', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
    ]);

    $veganSoup = Meal::factory()->tiers()->create([
        'name' => 'Monday Vegan Soup',
        'meal_type' => MealType::Soup,
        'category' => RecipeCategory::Soup,
        'total_calories' => 150,
    ]);

    $boneBroth = Meal::factory()->tiers()->create([
        'name' => 'Monday Bone Broth',
        'meal_type' => MealType::Soup,
        'category' => RecipeCategory::Soup,
        'total_calories' => 120,
    ]);

    $tuesdayVeganSoup = Meal::factory()->tiers()->create([
        'name' => 'Tuesday Vegan Soup',
        'meal_type' => MealType::Soup,
        'category' => RecipeCategory::Soup,
        'total_calories' => 145,
    ]);

    $plan = MealPlan::query()->create([
        'name' => 'Production Weekly',
        'goal' => 'Customer production schedule',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => 'balanced',
        'published_starts_on' => now()->toDateString(),
        'published_ends_on' => now()->addDays(6)->toDateString(),
    ]);

    foreach ([1 => [$veganSoup, $boneBroth], 2 => [$tuesdayVeganSoup, $boneBroth]] as $dayNumber => $meals) {
        foreach ($meals as $slotIndex => $meal) {
            MealPlanDayMeal::query()->create([
                'meal_plan_id' => $plan->id,
                'meal_id' => $meal->id,
                'day_number' => $dayNumber,
                'slot_type' => MealPlanSlotType::Soup->value,
                'slot_index' => $slotIndex + 1,
                'is_option_b' => false,
            ]);
        }
    }

    config(['customer_nutrition.production_meal_plan_id' => $plan->id]);

    $response = $this->actingAs($user)->getJson('/api/menu/adapted');

    $response->assertSuccessful()
        ->assertJsonPath('production_meal_plan_id', $plan->id)
        ->assertJsonPath('scheduled_soups_by_weekday.1.0.name', 'Monday Vegan Soup')
        ->assertJsonPath('scheduled_soups_by_weekday.1.1.name', 'Monday Bone Broth')
        ->assertJsonPath('scheduled_soups_by_weekday.2.0.name', 'Tuesday Vegan Soup')
        ->assertJsonPath('scheduled_soups_by_weekday.2.1.name', 'Monday Bone Broth');

    expect($response->json('scheduled_soups_by_weekday.3'))->toBeNull();
});

test('adapted menu exposes full craft day options with one breakfast and four mains per weekday', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
    ]);

    $breakfast = Meal::factory()->tiers()->create([
        'name' => 'Gouda & Spinach Scramble',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 300,
    ]);

    $mains = collect(range(1, 4))->map(fn (int $index) => Meal::factory()->tiers()->create([
        'name' => "Main {$index} Day One",
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 400 + $index,
    ]));

    $saladOne = Meal::factory()->tiers()->create([
        'name' => 'Rotating Salad',
        'meal_type' => MealType::Salad,
        'category' => RecipeCategory::SideSalad,
        'total_calories' => 120,
    ]);
    $saladTwo = Meal::factory()->tiers()->create([
        'name' => 'Classic Garden Salad',
        'meal_type' => MealType::Salad,
        'category' => RecipeCategory::SideSalad,
        'total_calories' => 90,
    ]);

    $dessertOne = Meal::factory()->tiers()->create([
        'name' => 'Chia Day One',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 318,
    ]);
    $dessertTwo = Meal::factory()->tiers()->create([
        'name' => 'Fruit Salad Bowl',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 150,
    ]);

    $plan = MealPlan::query()->create([
        'name' => 'Production Weekly Full Craft',
        'goal' => 'Customer production schedule',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => 'balanced',
        'published_starts_on' => now()->toDateString(),
        'published_ends_on' => now()->addDays(6)->toDateString(),
    ]);

    $slots = [
        [MealPlanSlotType::Breakfast, 1, $breakfast],
        [MealPlanSlotType::Main, 1, $mains[0]],
        [MealPlanSlotType::Main, 2, $mains[1]],
        [MealPlanSlotType::Main, 3, $mains[2]],
        [MealPlanSlotType::Main, 4, $mains[3]],
        [MealPlanSlotType::Salad, 1, $saladOne],
        [MealPlanSlotType::Salad, 2, $saladTwo],
        [MealPlanSlotType::Dessert, 1, $dessertOne],
        [MealPlanSlotType::Dessert, 2, $dessertTwo],
    ];

    foreach ($slots as [$slotType, $slotIndex, $meal]) {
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

    $response = $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full');

    $response->assertSuccessful()
        ->assertJsonCount(1, 'scheduled_full_craft_by_weekday.1.breakfasts')
        ->assertJsonCount(4, 'scheduled_full_craft_by_weekday.1.meals')
        ->assertJsonCount(2, 'scheduled_full_craft_by_weekday.1.sideSalads')
        ->assertJsonCount(2, 'scheduled_full_craft_by_weekday.1.desserts')
        ->assertJsonPath('scheduled_full_craft_by_weekday.1.breakfasts.0.name', 'Gouda & Spinach Scramble')
        ->assertJsonPath('scheduled_full_craft_by_weekday.1.desserts.0.name', 'Chia Day One')
        ->assertJsonPath('scheduled_full_craft_by_weekday.1.sideSalads.1.name', 'Classic Garden Salad');
});

test('adapted menu keeps sunday breakfast when production plan still references legacy halloumi scramble name', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
    ]);

    $breakfast = Meal::factory()->tiers()->create([
        'name' => 'Halloumi & Spinach Scramble',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 300,
    ]);

    $main = Meal::factory()->tiers()->create([
        'name' => 'Sunday Main',
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 420,
    ]);

    $plan = MealPlan::query()->create([
        'name' => 'Legacy Halloumi Production Plan',
        'goal' => 'Customer production schedule',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => 'balanced',
        'published_starts_on' => now()->toDateString(),
        'published_ends_on' => now()->addDays(6)->toDateString(),
    ]);

    foreach ([
        [MealPlanSlotType::Breakfast, 1, $breakfast],
        [MealPlanSlotType::Main, 1, $main],
    ] as [$slotType, $slotIndex, $meal]) {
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

    $response = $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full');

    $response->assertSuccessful()
        ->assertJsonCount(1, 'scheduled_full_craft_by_weekday.1.breakfasts')
        ->assertJsonPath('scheduled_full_craft_by_weekday.1.breakfasts.0.name', 'Halloumi & Spinach Scramble');
});

test('adapted menu applies craft-specific calorie budgets when craft_key is provided', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 1500,
    ]);

    $response = $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=business');

    $response->assertSuccessful()
        ->assertJsonPath('plan.craft_key', 'business')
        ->assertJsonPath('plan.craft_day_calories', 650);
});

test('adapted menu day craft snaps to the nearest Day Craft library total', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 2000,
    ]);

    $response = $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=day');

    $response->assertSuccessful()
        ->assertJsonPath('plan.craft_key', 'day')
        ->assertJsonPath('plan.craft_day_calories', 1400);
});

test('adapted menu returns day macro tolerance and consistent daily macros across tier switches', function () {
    $user = User::factory()->create();
    $profile = CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 2000,
        'protein_percentage' => 40,
        'carb_percentage' => 30,
        'fat_percentage' => 30,
    ]);

    $at2000 = $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full');
    $at2000->assertSuccessful()
        ->assertJsonPath('plan.plan_tier', 2000)
        ->assertJsonPath('plan.day_macro_tolerance.protein_g', 15);

    $proteinAt2000 = (float) $at2000->json('plan.daily_macros.protein_g');
    expect($proteinAt2000)->toBeGreaterThanOrEqual(190)->toBeLessThanOrEqual(200);

    $profile->update(['daily_calorie_target' => 1500]);
    $user->refresh();

    $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full')->assertSuccessful()
        ->assertJsonPath('plan.plan_tier', 1500);

    $profile->update(['daily_calorie_target' => 2000]);
    $user->refresh();

    $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full')->assertSuccessful()
        ->assertJsonPath('plan.plan_tier', 2000);

    expect((float) $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full')->json('plan.daily_macros.protein_g'))
        ->toBe($proteinAt2000);
});

test('adapted menu swaps scheduled coconut chia to greek when dairy is not filtered', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 2000,
        'allergies' => [],
        'food_filters' => [],
    ]);

    $plan = seedProductionFullCraftDayWithChiaDessert('Blueberry Walnut Chia Pudding');

    config(['customer_nutrition.production_meal_plan_id' => $plan->id]);

    $response = $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full');

    $response->assertSuccessful()
        ->assertJsonPath(
            'scheduled_full_craft_by_weekday.1.breakfasts.1.name',
            'Blueberry Walnut Greek Yogurt Chia Pudding',
        );
});

test('adapted menu keeps scheduled coconut chia when dairy is filtered', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 2000,
        'allergies' => ['dairy'],
        'food_filters' => ['dairy'],
    ]);

    $plan = seedProductionFullCraftDayWithChiaDessert('Blueberry Walnut Chia Pudding');

    config(['customer_nutrition.production_meal_plan_id' => $plan->id]);

    $response = $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full');

    $response->assertSuccessful()
        ->assertJsonPath(
            'scheduled_full_craft_by_weekday.1.breakfasts.1.name',
            'Blueberry Walnut Chia Pudding',
        );
});

test('adapted menu fixed portion catalog includes only one chia variant family per profile', function () {
    $user = User::factory()->create();
    CustomerProfile::factory()->for($user)->create([
        'daily_calorie_target' => 2000,
        'allergies' => [],
        'food_filters' => [],
    ]);

    Meal::factory()->tiers()->create([
        'name' => 'Blueberry Walnut Chia Pudding',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 318,
        'library_sort_order' => 10,
    ]);

    Meal::factory()->tiers()->create([
        'name' => 'Blueberry Walnut Greek Yogurt Chia Pudding',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 201,
        'library_sort_order' => 11,
    ]);

    $response = $this->actingAs($user)->getJson('/api/menu/adapted?craft_key=full');

    $response->assertSuccessful();

    $fixedNames = collect($response->json('fixed_portion_meals'))->pluck('name');

    expect($fixedNames)->toContain('Blueberry Walnut Greek Yogurt Chia Pudding')
        ->and($fixedNames)->not->toContain('Blueberry Walnut Chia Pudding');
});

function seedProductionFullCraftDayWithChiaDessert(string $chiaDessertName): MealPlan
{
    $breakfast = Meal::factory()->tiers()->create([
        'name' => 'Gouda & Spinach Scramble',
        'meal_type' => MealType::Breakfast,
        'category' => RecipeCategory::Breakfast,
        'total_calories' => 300,
    ]);

    $mains = collect(range(1, 4))->map(fn (int $index) => Meal::factory()->tiers()->create([
        'name' => "Main {$index} Day One",
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 400 + $index,
    ]));

    $saladOne = Meal::factory()->tiers()->create([
        'name' => 'Rotating Salad',
        'meal_type' => MealType::Salad,
        'category' => RecipeCategory::SideSalad,
        'total_calories' => 120,
    ]);

    $saladTwo = Meal::factory()->tiers()->create([
        'name' => 'Classic Garden Salad',
        'meal_type' => MealType::Salad,
        'category' => RecipeCategory::SideSalad,
        'total_calories' => 90,
    ]);

    $coconutChia = Meal::factory()->tiers()->create([
        'name' => $chiaDessertName,
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 318,
    ]);

    $greekChiaName = str_replace('Chia Pudding', 'Greek Yogurt Chia Pudding', $chiaDessertName);

    Meal::factory()->tiers()->create([
        'name' => $greekChiaName,
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 201,
    ]);

    $bakedDessert = Meal::factory()->tiers()->create([
        'name' => 'Chocolate Orange Brownie',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 180,
    ]);

    $dessertTwo = Meal::factory()->tiers()->create([
        'name' => 'Fruit Salad Bowl',
        'meal_type' => MealType::Dessert,
        'category' => RecipeCategory::Dessert,
        'total_calories' => 150,
    ]);

    $plan = MealPlan::query()->create([
        'name' => 'Production Weekly Full Craft Chia Swap',
        'goal' => 'Customer production schedule',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => 'balanced',
        'published_starts_on' => now()->toDateString(),
        'published_ends_on' => now()->addDays(6)->toDateString(),
    ]);

    $slots = [
        [MealPlanSlotType::Breakfast, 1, $breakfast],
        [MealPlanSlotType::Breakfast, 2, $coconutChia],
        [MealPlanSlotType::Main, 1, $mains[0]],
        [MealPlanSlotType::Main, 2, $mains[1]],
        [MealPlanSlotType::Main, 3, $mains[2]],
        [MealPlanSlotType::Main, 4, $mains[3]],
        [MealPlanSlotType::Salad, 1, $saladOne],
        [MealPlanSlotType::Salad, 2, $saladTwo],
        [MealPlanSlotType::Dessert, 1, $bakedDessert],
        [MealPlanSlotType::Dessert, 2, $dessertTwo],
    ];

    foreach ($slots as [$slotType, $slotIndex, $meal]) {
        MealPlanDayMeal::query()->create([
            'meal_plan_id' => $plan->id,
            'meal_id' => $meal->id,
            'day_number' => 1,
            'slot_type' => $slotType->value,
            'slot_index' => $slotIndex,
            'is_option_b' => false,
        ]);
    }

    return $plan;
}
