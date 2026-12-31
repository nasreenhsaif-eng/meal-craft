<?php

use App\Enums\MealLibraryKey;
use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Models\Ingredient;
use App\Models\Meal;
use App\Models\MealCalorieTier;
use App\Models\User;
use App\Services\BalancedCanonicalMealRecipeRefiner;
use App\Support\ChickenKitchenPlateTargets;

test('the meal library index does not include meal tiers library meals', function () {
    $user = User::factory()->create();

    $classic = Meal::factory()->create(['name' => 'Classic Chicken Plate']);
    $tiers = Meal::factory()->create([
        'name' => 'Tiers Chicken Plate',
        'library_key' => MealLibraryKey::Tiers,
    ]);

    $this->actingAs($user)
        ->get(route('admin.meal-library'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/MealLibrary')
            ->has('meals', 1)
            ->where('meals.0.title', 'Classic Chicken Plate')
            ->where('meals.0.browseTab', 'chicken')
            ->has('browseTabs')
            ->where('browseTabs.0.id', 'all')
            ->where('browseTabs.1.id', 'chicken'));
});

test('the meal tiers library index only includes tiers meals', function () {
    $user = User::factory()->create();

    Meal::factory()->create(['name' => 'Classic Stay Put']);
    $tiers = Meal::factory()->create([
        'name' => 'Tiers Chicken Plate',
        'library_key' => MealLibraryKey::Tiers,
    ]);

    $this->actingAs($user)
        ->get(route('admin.meal-tiers-library'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/MealTiersLibrary')
            ->has('meals', 1)
            ->where('meals.0.title', $tiers->name)
            ->where('meals.0.category', 'Meal')
            ->where('meals.0.browseTab', 'chicken')
            ->where('meals.0.proteinFamily', 'chicken')
            ->where('meals.0.diet_tags', [])
            ->where('meals.0.isVegan', false)
            ->where('meals.0.meal_plan_tags', [])
            ->has('browseTabs', 1)
            ->where('browseTabs.0.id', 'all')
            ->where('browseTabs.0.count', 1));
});

test('the meal tiers library payload keeps chia pudding badges and overlapping vegan tags', function () {
    $user = User::factory()->create();

    Meal::factory()->create([
        'name' => 'Blueberry Walnut Greek Yogurt Chia Pudding',
        'library_key' => MealLibraryKey::Tiers,
        'category' => RecipeCategory::ChiaPudding,
        'diet_tags' => ['Vegetarian'],
        'meal_plan_tags' => ['Balanced'],
        'library_sort_order' => 1,
    ]);
    Meal::factory()->create([
        'name' => 'Coconut Cacao Chia Pudding',
        'library_key' => MealLibraryKey::Tiers,
        'category' => RecipeCategory::Dessert,
        'diet_tags' => ['Vegan'],
        'meal_plan_tags' => ['Ketobiotic'],
        'library_sort_order' => 2,
    ]);
    Meal::factory()->create([
        'name' => 'Vegan Lentil Bowl',
        'library_key' => MealLibraryKey::Tiers,
        'category' => RecipeCategory::Meal,
        'diet_tags' => ['Vegan'],
        'meal_plan_tags' => ['Balanced'],
        'library_sort_order' => 3,
    ]);

    $this->actingAs($user)
        ->get(route('admin.meal-tiers-library'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/MealTiersLibrary')
            ->has('meals', 3)
            ->where('meals.0.title', 'Blueberry Walnut Greek Yogurt Chia Pudding')
            ->where('meals.0.category', 'Chia Pudding')
            ->where('meals.0.browseTab', 'chia_pudding')
            ->where('meals.0.isVegan', false)
            ->where('meals.1.title', 'Coconut Cacao Chia Pudding')
            ->where('meals.1.category', 'Dessert')
            ->where('meals.1.isVegan', true)
            ->where('meals.1.diet_tags', ['Vegan'])
            ->where('meals.2.title', 'Vegan Lentil Bowl')
            ->where('meals.2.category', 'Meal')
            ->where('meals.2.browseTab', 'vegan')
            ->where('meals.2.isVegan', true));
});

test('the meal tiers library browse tabs are plan protocols from meal plan tags', function () {
    $user = User::factory()->create();

    Meal::factory()->create([
        'name' => 'Balanced Tiers Plate',
        'library_key' => MealLibraryKey::Tiers,
        'meal_plan_tags' => ['Balanced'],
    ]);
    Meal::factory()->create([
        'name' => 'Ketobiotic Tiers Plate',
        'library_key' => MealLibraryKey::Tiers,
        'meal_plan_tags' => ['Ketobiotic'],
    ]);
    Meal::factory()->create([
        'name' => 'Shared Protocol Plate',
        'library_key' => MealLibraryKey::Tiers,
        'meal_plan_tags' => ['Balanced', 'Ketobiotic'],
    ]);

    $this->actingAs($user)
        ->get(route('admin.meal-tiers-library'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/MealTiersLibrary')
            ->has('browseTabs', 3)
            ->where('browseTabs.0.id', 'all')
            ->where('browseTabs.0.count', 3)
            ->where('browseTabs.1.id', 'balanced')
            ->where('browseTabs.1.count', 2)
            ->where('browseTabs.2.id', 'ketobiotic')
            ->where('browseTabs.2.count', 2));
});

test('copying a classic chicken meal into the tiers library creates a new row with calorie tabs', function () {
    $user = User::factory()->create();

    $chicken = Ingredient::factory()->create([
        'name' => 'Chicken Breast',
        'is_verified' => true,
        'calories' => 165,
        'protein' => 31,
        'carbs' => 0,
        'fat' => 3.6,
        'usda_food_category' => 'Proteins',
    ]);
    $rice = Ingredient::factory()->create([
        'name' => 'Brown Rice',
        'is_verified' => true,
        'calories' => 110,
        'protein' => 2.5,
        'carbs' => 23,
        'fat' => 0.9,
        'usda_food_category' => 'Grains',
    ]);
    $oil = Ingredient::factory()->create([
        'name' => 'Olive Oil',
        'is_verified' => true,
        'calories' => 884,
        'protein' => 0,
        'carbs' => 0,
        'fat' => 100,
        'usda_food_category' => 'Fats',
    ]);
    $salt = Ingredient::factory()->create([
        'name' => 'Sea Salt',
        'is_verified' => true,
        'calories' => 0,
        'protein' => 0,
        'carbs' => 0,
        'fat' => 0,
        'usda_food_category' => 'Spices and Herbs',
    ]);

    $classic = Meal::factory()->create([
        'name' => 'Rosemary Garlic Chicken',
        'category' => RecipeCategory::Meal,
        'meal_type' => MealType::Main,
        'library_key' => MealLibraryKey::Classic,
    ]);
    $classic->ingredients()->attach([
        $chicken->id => ['amount_grams' => 150, 'amount' => 150, 'unit' => 'g'],
        $rice->id => ['amount_grams' => 100, 'amount' => 100, 'unit' => 'g'],
        $oil->id => ['amount_grams' => 14, 'amount' => 14, 'unit' => 'g'],
        $salt->id => ['amount_grams' => 2, 'amount' => 2, 'unit' => 'g'],
    ]);

    $originalChickenGrams = (float) $classic->ingredients()->where('ingredients.id', $chicken->id)->first()?->pivot->amount_grams;

    $this->actingAs($user)
        ->post(route('admin.meal-tiers-library.copy'), ['meal_id' => $classic->id])
        ->assertRedirect(route('admin.meal-tiers-library'));

    $classic->refresh();
    expect((float) $classic->ingredients()->where('ingredients.id', $chicken->id)->first()?->pivot->amount_grams)
        ->toBe($originalChickenGrams)
        ->and($classic->library_key)->toBe(MealLibraryKey::Classic);

    $copy = Meal::queryForMealTiersLibrary()->where('name', 'Rosemary Garlic Chicken')->first();
    expect($copy)->not->toBeNull()
        ->and($copy->id)->not->toBe($classic->id)
        ->and($copy->library_key)->toBe(MealLibraryKey::Tiers);

    $tiers = MealCalorieTier::query()->where('meal_id', $copy->id)->orderBy('calorie_tier')->get();
    expect($tiers->pluck('calorie_tier')->all())->toBe([400, 500, 550, 600, 700, 800]);

    $fourHundred = $tiers->firstWhere('calorie_tier', 400);
    $chickenOnFourHundred = $fourHundred?->ingredients()->where('ingredients.id', $chicken->id)->first();
    expect($chickenOnFourHundred)->not->toBeNull()
        ->and((float) $chickenOnFourHundred->pivot->amount_grams)->toBe(135.0);

    $this->actingAs($user)
        ->get(route('admin.meal-tiers-library'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/MealTiersLibrary')
            ->where('meals.0.title', 'Rosemary Garlic Chicken')
            ->where('meals.0.detailView.shortDescription', '')
            ->where('meals.0.calorieTiers.0.ingredientSections.0.title', 'Main / plated portions')
            ->where('meals.0.calorieTiers.0.ingredientSections.0.items.0.ingredientId', fn ($id) => is_int($id) && $id > 0)
            ->where('meals.0.calorieTiers.0.ingredientSections.0.items.0.isBaseRecipe', false)
            ->where('meals.0.calorieTiers.0.ingredients.0.name', 'Chicken Breast')
            ->where('meals.0.calorieTiers.0.ingredients.0.is_base_recipe', false));
});

test('admins can store a one-size chia pudding in the meal tiers library', function () {
    $user = User::factory()->create();
    $chia = Ingredient::factory()->create([
        'name' => 'Chia Seeds',
        'is_verified' => true,
        'calories' => 486,
        'protein' => 17,
        'carbs' => 42,
        'fat' => 31,
    ]);

    $this->actingAs($user)
        ->post(route('admin.meal-tiers-library.store'), [
            'name' => 'Kitchen Test Chia Pudding',
            'category' => RecipeCategory::Dessert->value,
            'ingredients' => [
                ['ingredient_id' => $chia->id, 'amount_grams' => 40],
            ],
        ])
        ->assertRedirect(route('admin.meal-tiers-library'));

    $meal = Meal::queryForMealTiersLibrary()->where('name', 'Kitchen Test Chia Pudding')->firstOrFail();
    expect($meal->library_key)->toBe(MealLibraryKey::Tiers)
        ->and($meal->calorieTiers)->toHaveCount(0)
        ->and($meal->ingredients)->toHaveCount(1);
});

test('queryForMealLibrary still returns classic meals after a tiers copy', function () {
    $classic = Meal::factory()->create(['name' => 'Keep Classic']);
    Meal::factory()->create([
        'name' => 'Tiers Hidden From Classic Query',
        'library_key' => MealLibraryKey::Tiers,
    ]);

    expect(Meal::queryForMealLibrary()->whereKey($classic->id)->exists())->toBeTrue()
        ->and(Meal::queryForMealLibrary()->where('name', 'Tiers Hidden From Classic Query')->exists())->toBeFalse();
});

test('copying the rosemary garlic chicken plate authors the kitchen oil plate', function () {
    $user = User::factory()->create();

    $base = Ingredient::factory()->create([
        'name' => 'Rosemary Garlic Chicken (Base)',
        'is_verified' => true,
        'usda_food_category' => 'Base Ingredient',
        'calories' => 200,
        'protein' => 24,
        'carbs' => 3,
        'fat' => 10,
    ]);
    $chicken = Ingredient::factory()->create([
        'name' => 'Chicken Breast',
        'is_verified' => true,
        'calories' => 120,
        'protein' => 23,
        'carbs' => 0,
        'fat' => 2.6,
        'usda_food_category' => 'Proteins',
    ]);
    $potato = Ingredient::factory()->create(['name' => 'Sweet Potato', 'is_verified' => true, 'usda_food_category' => 'Vegetables', 'calories' => 86, 'protein' => 1.6, 'carbs' => 20, 'fat' => 0.1]);
    $spinach = Ingredient::factory()->create(['name' => 'Spinach (Fresh)', 'is_verified' => true, 'usda_food_category' => 'Vegetables', 'calories' => 23, 'protein' => 2.9, 'carbs' => 3.6, 'fat' => 0.4]);
    $mushrooms = Ingredient::factory()->create(['name' => 'Mushrooms', 'is_verified' => true, 'usda_food_category' => 'Vegetables', 'calories' => 22, 'protein' => 3.1, 'carbs' => 3.3, 'fat' => 0.3]);
    $oil = Ingredient::factory()->create(['name' => 'Olive Oil (Extra Virgin)', 'is_verified' => true, 'usda_food_category' => 'Fats', 'calories' => 884, 'protein' => 0, 'carbs' => 0, 'fat' => 100]);
    $garlic = Ingredient::factory()->create(['name' => 'Garlic (Raw)', 'is_verified' => true]);
    $rosemary = Ingredient::factory()->create(['name' => 'Rosemary (Fresh)', 'is_verified' => true]);
    $pepper = Ingredient::factory()->create(['name' => 'Black Pepper', 'is_verified' => true]);

    $classic = Meal::factory()->create([
        'name' => BalancedCanonicalMealRecipeRefiner::ROSEMARY_GARLIC_CHICKEN_PLATE_NAME,
        'category' => RecipeCategory::Meal,
        'meal_type' => MealType::Main,
        'library_key' => MealLibraryKey::Classic,
    ]);
    $classic->ingredients()->attach([
        $base->id => ['amount_grams' => 115, 'amount' => 115, 'unit' => 'g'],
        $potato->id => ['amount_grams' => 85, 'amount' => 85, 'unit' => 'g'],
        $spinach->id => ['amount_grams' => 55, 'amount' => 55, 'unit' => 'g'],
        $mushrooms->id => ['amount_grams' => 45, 'amount' => 45, 'unit' => 'g'],
        $oil->id => ['amount_grams' => 5, 'amount' => 5, 'unit' => 'g'],
        $garlic->id => ['amount_grams' => 5, 'amount' => 5, 'unit' => 'g'],
        $rosemary->id => ['amount_grams' => 5, 'amount' => 5, 'unit' => 'g'],
        $pepper->id => ['amount_grams' => 1, 'amount' => 1, 'unit' => 'g'],
    ]);

    $this->actingAs($user)
        ->post(route('admin.meal-tiers-library.copy'), ['meal_id' => $classic->id])
        ->assertRedirect(route('admin.meal-tiers-library'));

    $copy = Meal::queryForMealTiersLibrary()
        ->where('name', BalancedCanonicalMealRecipeRefiner::ROSEMARY_GARLIC_CHICKEN_PLATE_NAME)
        ->first();

    expect($copy)->not->toBeNull();

    $fiveHundred = MealCalorieTier::query()
        ->where('meal_id', $copy->id)
        ->where('calorie_tier', 500)
        ->first();

    $fourHundred = MealCalorieTier::query()
        ->where('meal_id', $copy->id)
        ->where('calorie_tier', 400)
        ->first();
    $eightHundred = MealCalorieTier::query()
        ->where('meal_id', $copy->id)
        ->where('calorie_tier', 800)
        ->first();

    expect($fiveHundred)->not->toBeNull()
        ->and((float) $fiveHundred->ingredients()->where('ingredients.id', $base->id)->first()?->pivot->amount_grams)->toBe(130.0)
        ->and((float) $fiveHundred->ingredients()->where('ingredients.id', $oil->id)->first()?->pivot->amount_grams)->toBe(5.0)
        ->and($fiveHundred->ingredients()->where('ingredients.id', $chicken->id)->exists())->toBeFalse()
        ->and((float) $fourHundred?->ingredients()->where('ingredients.id', $base->id)->first()?->pivot->amount_grams)->toBe(100.0)
        ->and((float) $fourHundred?->ingredients()->where('ingredients.id', $oil->id)->first()?->pivot->amount_grams)->toBe(5.0)
        ->and((float) $eightHundred?->ingredients()->where('ingredients.id', $base->id)->first()?->pivot->amount_grams)->toBe(225.0)
        ->and((float) $eightHundred?->ingredients()->where('ingredients.id', $oil->id)->first()?->pivot->amount_grams)->toBe(5.0)
        ->and(ChickenKitchenPlateTargets::containerMl())->toBe(1000.0);

    expect((float) $classic->ingredients()->where('ingredients.id', $base->id)->first()?->pivot->amount_grams)->toBe(115.0);
});

test('copy all missing classic meals into the meal tiers library', function () {
    $user = User::factory()->create();

    Meal::factory()->create(['name' => 'Classic Alpha Bowl']);
    Meal::factory()->create(['name' => 'Classic Beta Bowl']);
    Meal::factory()->create([
        'name' => 'Classic Alpha Bowl',
        'library_key' => MealLibraryKey::Tiers,
    ]);

    $this->actingAs($user)
        ->post(route('admin.meal-tiers-library.copy-all'))
        ->assertRedirect(route('admin.meal-tiers-library'));

    expect(Meal::queryForMealTiersLibrary()->where('name', 'Classic Alpha Bowl')->count())->toBe(1)
        ->and(Meal::queryForMealTiersLibrary()->where('name', 'Classic Beta Bowl')->count())->toBe(1);
});

test('copy all skips classic meals excluded from the meal tiers library', function () {
    $user = User::factory()->create();

    Meal::factory()->create(['name' => 'Salmon Plate']);
    Meal::factory()->create(['name' => 'Classic Gamma Bowl']);

    $this->actingAs($user)
        ->post(route('admin.meal-tiers-library.copy-all'))
        ->assertRedirect(route('admin.meal-tiers-library'));

    expect(Meal::queryForMealTiersLibrary()->where('name', 'Salmon Plate')->count())->toBe(0)
        ->and(Meal::queryForMealTiersLibrary()->where('name', 'Classic Gamma Bowl')->count())->toBe(1);
});

test('excluded meals already in the tiers library are purged and hidden', function () {
    $user = User::factory()->create();

    Meal::factory()->create([
        'name' => 'High Protein Miso Crunch Salad',
        'library_key' => MealLibraryKey::Tiers,
        'category' => RecipeCategory::SideSalad,
    ]);

    $this->actingAs($user)
        ->get(route('admin.meal-tiers-library'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/MealTiersLibrary')
            ->has('meals', 0));

    expect(Meal::withTrashed()
        ->where('library_key', MealLibraryKey::Tiers)
        ->where('name', 'High Protein Miso Crunch Salad')
        ->whereNotNull('deleted_at')
        ->exists())->toBeTrue();
});

test('side salads without calorie tabs still show persisted micronutrients', function () {
    $user = User::factory()->create();

    Meal::factory()->create([
        'name' => 'Garden Side Salad Micros',
        'library_key' => MealLibraryKey::Tiers,
        'category' => RecipeCategory::SideSalad,
        'total_calories' => 149,
        'total_protein' => 2.4,
        'total_carbs' => 11.4,
        'total_fat' => 11.6,
        'total_vitamin_c' => 17.4,
        'total_iron' => 1.4,
        'total_calcium' => 58.8,
        'total_folate' => 141.6,
        'nutrition_aggregates_synced' => true,
    ]);

    $this->actingAs($user)
        ->get(route('admin.meal-tiers-library'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/MealTiersLibrary')
            ->has('meals', 1)
            ->where('meals.0.usesTabs', false)
            ->where('meals.0.detailView.nutritionalData.sections.1.rows.1.value', '17.4')
            ->where('meals.0.detailView.nutritionalData.sections.2.rows.1.value', '1.4'));
});
