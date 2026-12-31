<?php

use App\Models\Ingredient;
use App\Support\MealDetailIngredientPresentation;

test('groups meal detail ingredients into plated portions fats seasonings sauces and garnish', function () {
    $chicken = Ingredient::factory()->make(['name' => 'Chicken Breast', 'usda_food_category' => 'Proteins']);
    $rice = Ingredient::factory()->make(['name' => 'Brown Rice', 'usda_food_category' => 'Grains']);
    $oil = Ingredient::factory()->make(['name' => 'Olive Oil', 'usda_food_category' => 'Fats']);
    $pepper = Ingredient::factory()->make(['name' => 'Black Pepper', 'usda_food_category' => 'Spices and Herbs']);
    $sauce = Ingredient::factory()->make(['name' => 'Garlic Sauce', 'usda_food_category' => 'Condiments']);
    $parsley = Ingredient::factory()->make(['name' => 'Fresh Parsley', 'usda_food_category' => 'Vegetables']);

    foreach ([$chicken, $rice, $oil, $pepper, $sauce, $parsley] as $ingredient) {
        $ingredient->setRelation('pivot', (object) ['amount_grams' => 10]);
    }

    $sections = MealDetailIngredientPresentation::sectionsFromIngredients(
        [$parsley, $sauce, $pepper, $oil, $rice, $chicken],
        static fn (Ingredient $ingredient, float $grams): string => $ingredient->name,
    );

    expect(array_column($sections, 'title'))->toBe([
        'Main / plated portions',
        'Cooking fats & oils',
        'Seasonings / spices',
        'Sauces & dressings',
        'Garnish',
    ])
        ->and($sections[0]['items'][0]['line'])->toBe('Chicken Breast')
        ->and($sections[4]['items'][0]['line'])->toBe('Fresh Parsley');
});

test('omits the garnish section when a meal has no garnish rows', function () {
    $chicken = Ingredient::factory()->make(['name' => 'Chicken Breast', 'usda_food_category' => 'Proteins']);
    $chicken->setRelation('pivot', (object) ['amount_grams' => 120]);

    $sections = MealDetailIngredientPresentation::sectionsFromIngredients(
        [$chicken],
        static fn (Ingredient $ingredient, float $grams): string => $ingredient->name,
    );

    expect(array_column($sections, 'title'))->toBe(['Main / plated portions']);
});

test('keeps fresh garlic ginger and sesame seeds out of seasonings and cooking fats', function () {
    $garlic = Ingredient::factory()->make(['name' => 'Garlic (Raw)', 'usda_food_category' => 'Vegetables']);
    $ginger = Ingredient::factory()->make(['name' => 'Ginger (Raw)', 'usda_food_category' => 'Vegetables']);
    $garlicPowder = Ingredient::factory()->make(['name' => 'Garlic Powder', 'usda_food_category' => 'Spices']);
    $groundGinger = Ingredient::factory()->make(['name' => 'Ground Ginger', 'usda_food_category' => 'Spices']);
    $salt = Ingredient::factory()->make(['name' => 'Sea Salt', 'usda_food_category' => 'Spices']);
    $sesame = Ingredient::factory()->make(['name' => 'Sesame Seeds', 'usda_food_category' => 'Fats/Nuts']);
    $oil = Ingredient::factory()->make(['name' => 'Sesame Oil', 'usda_food_category' => 'Fats']);

    expect(MealDetailIngredientPresentation::groupKey($garlic))->toBe(MealDetailIngredientPresentation::GROUP_MAIN)
        ->and(MealDetailIngredientPresentation::groupKey($ginger))->toBe(MealDetailIngredientPresentation::GROUP_MAIN)
        ->and(MealDetailIngredientPresentation::groupKey($garlicPowder))->toBe(MealDetailIngredientPresentation::GROUP_SEASONINGS)
        ->and(MealDetailIngredientPresentation::groupKey($groundGinger))->toBe(MealDetailIngredientPresentation::GROUP_SEASONINGS)
        ->and(MealDetailIngredientPresentation::groupKey($salt))->toBe(MealDetailIngredientPresentation::GROUP_SEASONINGS)
        ->and(MealDetailIngredientPresentation::groupKey($sesame))->toBe(MealDetailIngredientPresentation::GROUP_GARNISH)
        ->and(MealDetailIngredientPresentation::groupKey($oil))->toBe(MealDetailIngredientPresentation::GROUP_FATS)
        ->and(MealDetailIngredientPresentation::isGarnishIngredient($garlic))->toBeFalse();
});

test('marks prepared bases without components or instructions as having no diy breakdown', function () {
    $base = Ingredient::factory()->make([
        'name' => 'Almond Flour (Base)',
        'usda_food_category' => 'Base Ingredient',
        'instructions' => null,
    ]);
    $base->setRelation('components', collect());

    expect(MealDetailIngredientPresentation::hasDiyBreakdown($base))->toBeFalse()
        ->and(MealDetailIngredientPresentation::structuredItem($base, '40g Almond Flour (cooked plated portion)'))->toMatchArray([
            'isBaseRecipe' => true,
            'hasDiyBreakdown' => false,
        ]);
});
