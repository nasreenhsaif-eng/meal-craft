<?php

use App\Enums\MealLibraryKey;
use App\Enums\MealPlanSchemaType;
use App\Enums\MealPlanSlotType;
use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Models\Ingredient;
use App\Models\Meal;
use App\Models\MealPlan;
use App\Services\BalancedChiaDessertRecipeRefiner;
use App\Services\BalancedWeeklyMealPlanBuilder;
use App\Services\BalancedWeeklyRotationSchedule;
use App\Support\WholeFoodDietPolicy;

/**
 * @param  array{category?: RecipeCategory, meal_type?: MealType, calories?: float}  $overrides
 */
function weeklyPlanDeckMeal(string $name, array $overrides = []): Meal
{
    return Meal::factory()->create(array_merge([
        'name' => $name,
        'category' => RecipeCategory::Meal,
        'meal_type' => MealType::Main,
        'total_calories' => 360,
        'total_protein' => 30,
        'total_carbs' => 35,
        'total_fat' => 12,
        'library_sort_order' => 500,
    ], $overrides));
}

function seedBalancedWeeklyPlanDeck(): void
{
    Ingredient::query()->create([
        'name' => 'Bone Broth (Base)',
        'usda_food_category' => 'Base Ingredient',
        'calories' => 63,
        'protein' => 5.8,
        'carbs' => 0.6,
        'fat' => 4,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
        'is_verified' => true,
    ]);

    foreach (BalancedWeeklyRotationSchedule::allScheduledMealNames() as $name) {
        weeklyPlanDeckMeal($name);
    }
}

test('balanced weekly plan builder creates seven day rotating menus with fourteen slots per day', function (): void {
    seedBalancedWeeklyPlanDeck();

    $result = app(BalancedWeeklyMealPlanBuilder::class)->build(refineRecipes: false);

    $plan = $result['plan'];
    $slotsPerDay = count(MealPlanSlotType::daySlotTemplate());

    expect($plan->schema_type)->toBe(MealPlanSchemaType::WeeklyStructured)
        ->and($plan->name)->toBe(BalancedWeeklyMealPlanBuilder::PLAN_NAME)
        ->and($slotsPerDay)->toBe(14)
        ->and($result['slots'])->toBe(7 * $slotsPerDay)
        ->and($plan->dayMeals()->count())->toBe($result['slots'] * 2);

    $dayOneDessert = $plan->dayMeals()
        ->where('day_number', 1)
        ->where('slot_type', MealPlanSlotType::Dessert->value)
        ->where('slot_index', 1)
        ->where('is_option_b', false)
        ->first()
        ?->meal?->name;

    $dayTwoDessert = $plan->dayMeals()
        ->where('day_number', 2)
        ->where('slot_type', MealPlanSlotType::Dessert->value)
        ->where('slot_index', 1)
        ->where('is_option_b', false)
        ->first()
        ?->meal?->name;

    $dayOneChiaBreakfast = $plan->dayMeals()
        ->where('day_number', 1)
        ->where('slot_type', MealPlanSlotType::Breakfast->value)
        ->where('slot_index', 2)
        ->where('is_option_b', false)
        ->first()
        ?->meal?->name;

    $dayOneSavoryBreakfast = $plan->dayMeals()
        ->where('day_number', 1)
        ->where('slot_type', MealPlanSlotType::Breakfast->value)
        ->where('slot_index', 1)
        ->where('is_option_b', false)
        ->first()
        ?->meal?->name;

    expect($dayOneDessert)->toBe(BalancedWeeklyRotationSchedule::mealNameForDay(1, MealPlanSlotType::Dessert, 1))
        ->and($dayTwoDessert)->toBe(BalancedWeeklyRotationSchedule::mealNameForDay(2, MealPlanSlotType::Dessert, 1))
        ->and($dayOneChiaBreakfast)->toBe(BalancedWeeklyRotationSchedule::mealNameForDay(1, MealPlanSlotType::Breakfast, 2))
        ->and($dayOneSavoryBreakfast)->toBe('Gouda & Spinach Scramble');

    foreach (range(1, 7) as $day) {
        $rotatingSoup = $plan->dayMeals()
            ->where('day_number', $day)
            ->where('slot_type', MealPlanSlotType::Soup->value)
            ->where('slot_index', 1)
            ->where('is_option_b', false)
            ->first()
            ?->meal?->name;

        $boneBroth = $plan->dayMeals()
            ->where('day_number', $day)
            ->where('slot_type', MealPlanSlotType::Soup->value)
            ->where('slot_index', 2)
            ->where('is_option_b', false)
            ->first()
            ?->meal?->name;

        expect($rotatingSoup)->toBe(BalancedWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Soup, 1))
            ->and($boneBroth)->toBe('Bone Broth Cup');

        $liverMain = $plan->dayMeals()
            ->where('day_number', $day)
            ->where('slot_type', MealPlanSlotType::Main->value)
            ->where('slot_index', 5)
            ->where('is_option_b', false)
            ->first()
            ?->meal?->name;

        expect($liverMain)->toBe(
            BalancedWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 5),
        );

        $beefMain = $plan->dayMeals()
            ->where('day_number', $day)
            ->where('slot_type', MealPlanSlotType::Main->value)
            ->where('slot_index', 4)
            ->where('is_option_b', false)
            ->first()
            ?->meal?->name;

        expect($beefMain)->toBe(
            BalancedWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 4),
        );

        $veganMain = $plan->dayMeals()
            ->where('day_number', $day)
            ->where('slot_type', MealPlanSlotType::Main->value)
            ->where('slot_index', 6)
            ->where('is_option_b', false)
            ->first()
            ?->meal?->name;

        expect($veganMain)->toBe(
            BalancedWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 6),
        );
    }
});

test('balanced weekly plan prefers meal tiers library copies by name', function (): void {
    seedBalancedWeeklyPlanDeck();

    $classic = Meal::queryForMealLibrary()->where('name', 'Gouda & Spinach Scramble')->firstOrFail();
    $tiersCopy = Meal::factory()->tiers()->create([
        'name' => 'Gouda & Spinach Scramble',
        'category' => RecipeCategory::Breakfast,
        'meal_type' => MealType::Breakfast,
        'total_calories' => 300,
        'library_sort_order' => 1,
    ]);

    $result = app(BalancedWeeklyMealPlanBuilder::class)->build(refineRecipes: false);

    $scheduledBreakfast = $result['plan']->dayMeals()
        ->where('day_number', 1)
        ->where('slot_type', MealPlanSlotType::Breakfast->value)
        ->where('slot_index', 1)
        ->where('is_option_b', false)
        ->first();

    expect($scheduledBreakfast?->meal_id)->toBe($tiersCopy->id)
        ->and($scheduledBreakfast?->meal?->library_key)->toBe(MealLibraryKey::Tiers)
        ->and($classic->id)->not->toBe($tiersCopy->id);
});

test('chia dessert refiner standardizes deck meals on coconut chia base', function (): void {
    seedBalancedWeeklyPlanDeck();

    $base = Ingredient::query()->create([
        'name' => 'Coconut Chia Pudding (Base)',
        'usda_food_category' => 'Base Ingredient',
        'calories' => 265,
        'protein' => 3.9,
        'carbs' => 14.6,
        'fat' => 23,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
        'is_verified' => true,
        'is_base_recipe' => true,
    ]);

    Ingredient::query()->create([
        'name' => 'Blueberries',
        'usda_food_category' => 'Fruits',
        'calories' => 57,
        'protein' => 0.7,
        'carbs' => 14.5,
        'fat' => 0.3,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
    ]);

    Ingredient::query()->create([
        'name' => 'Walnuts',
        'usda_food_category' => 'Fats/Nuts',
        'calories' => 654,
        'protein' => 15.2,
        'carbs' => 13.7,
        'fat' => 65.2,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
    ]);

    Ingredient::query()->create([
        'name' => 'Pumpkin Seeds',
        'usda_food_category' => 'Fats/Nuts',
        'calories' => 559,
        'protein' => 30.2,
        'carbs' => 10.7,
        'fat' => 49.1,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
    ]);

    Ingredient::query()->create([
        'name' => 'Fresh Mint',
        'usda_food_category' => 'Herbs',
        'calories' => 70,
        'protein' => 3.75,
        'carbs' => 14.89,
        'fat' => 0.94,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
    ]);

    Ingredient::query()->create([
        'name' => 'Cinnamon',
        'usda_food_category' => 'Spices',
        'calories' => 247,
        'protein' => 4,
        'carbs' => 80.6,
        'fat' => 1.2,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
    ]);

    Ingredient::query()->create([
        'name' => 'Black Seeds',
        'usda_food_category' => 'Spices',
        'calories' => 345,
        'protein' => 16,
        'carbs' => 44,
        'fat' => 15,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
    ]);

    $meal = Meal::query()->where('name', 'Blueberry Walnut Chia Pudding')->firstOrFail();
    $meal->ingredients()->sync([
        $base->id => ['amount_grams' => 25],
    ]);

    app(BalancedChiaDessertRecipeRefiner::class)->refine('Blueberry Walnut Chia Pudding');

    $meal->refresh()->load('ingredients');
    $names = $meal->ingredients->pluck('name')->all();
    $baseLine = $meal->ingredients->firstWhere('name', 'Coconut Chia Pudding (Base)');

    expect($names)->not->toContain('Protein Powder (Isolate)')
        ->and($names)->not->toContain('Almond Milk (Unsweetened)')
        ->and($names)->toContain('Coconut Chia Pudding (Base)')
        ->and($names)->toContain('Blueberries')
        ->and($names)->toContain('Walnuts')
        ->and($names)->toContain('Black Seeds')
        ->and($names)->not->toContain('Pumpkin Seeds')
        ->and($names)->toContain('Cinnamon')
        ->and($meal->meal_type)->toBe(MealType::Dessert)
        ->and($meal->category)->toBe(RecipeCategory::ChiaPudding)
        ->and((float) $baseLine->pivot->amount_grams)->toBe(BalancedChiaDessertRecipeRefiner::COCONUT_CHIA_BASE_GRAMS)
        ->and($meal->total_calories)->toBeGreaterThanOrEqual(BalancedChiaDessertRecipeRefiner::MIN_CALORIES);
});

test('greek yogurt chia dessert refiner keeps gluten free without dairy free tag', function (): void {
    $base = Ingredient::query()->create([
        'name' => 'Greek Yogurt Chia Pudding (Base)',
        'usda_food_category' => 'Base Ingredient',
        'calories' => 120,
        'protein' => 8,
        'carbs' => 12,
        'fat' => 5,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
    ]);

    foreach (['Blueberries', 'Walnuts', 'Fresh Mint', 'Cinnamon', 'Psyllium Husks'] as $name) {
        Ingredient::query()->create([
            'name' => $name,
            'usda_food_category' => 'Pantry',
            'calories' => 50,
            'protein' => 2,
            'carbs' => 5,
            'fat' => 2,
            'b6' => 0,
            'b9_folate' => 0,
            'b12' => 0,
            'iron' => 0,
            'magnesium' => 0,
            'micronutrients' => [],
        ]);
    }

    $meal = Meal::query()->create([
        'name' => 'Blueberry Walnut Greek Yogurt Chia Pudding',
        'category' => RecipeCategory::Dessert,
        'meal_type' => MealType::Dessert,
        'diet_tags' => ['Vegetarian'],
        'library_sort_order' => 1,
    ]);

    $meal->ingredients()->sync([
        $base->id => ['amount_grams' => 150],
    ]);

    app(BalancedChiaDessertRecipeRefiner::class)->refine('Blueberry Walnut Greek Yogurt Chia Pudding');

    $meal->refresh();

    expect($meal->diet_tags)->toContain('Gluten-free')
        ->and($meal->diet_tags)->toContain('Vegetarian')
        ->and($meal->diet_tags)->not->toContain('Dairy-free')
        ->and(WholeFoodDietPolicy::violationsForMeal($meal->fresh(['ingredients'])))->toBe([]);
});

test('whole food policy flags meals with banned ingredients or missing tags', function (): void {
    $oats = Ingredient::query()->create([
        'name' => 'Oats (Rolled)',
        'usda_food_category' => 'Grains',
        'calories' => 389,
        'protein' => 16.9,
        'carbs' => 66.3,
        'fat' => 6.9,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
    ]);

    $meal = Meal::factory()->create([
        'name' => 'Bad Breakfast',
        'diet_tags' => ['Vegan'],
    ]);
    $meal->ingredients()->sync([$oats->id => ['amount_grams' => 30]]);

    $violations = WholeFoodDietPolicy::violationsForMeal($meal->fresh(['ingredients']));

    expect($violations)->toContain('Bad Breakfast: banned ingredient «Oats (Rolled)»')
        ->and($violations)->toContain('Bad Breakfast: missing diet tag «Dairy-free»')
        ->and($violations)->toContain('Bad Breakfast: missing diet tag «Gluten-free»');
});

test('whole food policy rejects excessive olive portions', function (): void {
    $olives = Ingredient::query()->create([
        'name' => 'Kalamata Olives',
        'usda_food_category' => 'Pantry',
        'calories' => 239,
        'protein' => 1.1,
        'carbs' => 4.3,
        'fat' => 25,
        'b6' => 0,
        'b9_folate' => 0,
        'b12' => 0,
        'iron' => 0,
        'magnesium' => 0,
        'micronutrients' => [],
    ]);

    $meal = Meal::factory()->create([
        'name' => 'Heavy Olive Plate',
        'diet_tags' => ['Vegan', 'Dairy-free', 'Gluten-free'],
    ]);
    $meal->ingredients()->sync([$olives->id => ['amount_grams' => 20]]);

    $violations = WholeFoodDietPolicy::violationsForMeal($meal->fresh(['ingredients']));

    expect($violations)->toContain('Heavy Olive Plate: olive portion too high (20g; max 15g per meal)');
});

test('rebuilding balanced weekly plan replaces existing plan with same name', function (): void {
    seedBalancedWeeklyPlanDeck();

    $first = app(BalancedWeeklyMealPlanBuilder::class)->build(refineRecipes: false);
    $second = app(BalancedWeeklyMealPlanBuilder::class)->build(refineRecipes: false);

    expect(MealPlan::query()->where('name', BalancedWeeklyMealPlanBuilder::PLAN_NAME)->count())->toBe(1)
        ->and($second['plan']->id)->not->toBe($first['plan']->id);
});

test('balanced weekly plan stores day-level 35/35/30 macro targets from diet protocol preset', function (): void {
    seedBalancedWeeklyPlanDeck();

    $builder = app(BalancedWeeklyMealPlanBuilder::class);
    [$dailyProtein, $dailyCarbs, $dailyFat] = $builder->referenceDailyMacros();

    $result = $builder->build(refineRecipes: false);
    $plan = $result['plan'];

    expect($dailyProtein)->toBe(131.25)
        ->and($dailyCarbs)->toBe(131.25)
        ->and($dailyFat)->toBe(50.0)
        ->and((float) $plan->target_total_calories / 7)->toBe(BalancedWeeklyMealPlanBuilder::REFERENCE_DAILY_CALORIES)
        ->and((float) $plan->target_total_protein_g / 7)->toBe($dailyProtein)
        ->and((float) $plan->target_total_carbs_g / 7)->toBe($dailyCarbs)
        ->and((float) $plan->target_total_fat_g / 7)->toBe($dailyFat);
});
