<?php

use App\Models\Ingredient;
use App\Support\KitchenSpoonPresentation;
use App\Support\RawPrepIngredientPresentation;

test('black seeds show a half teaspoon beside grams', function () {
    $seeds = new Ingredient([
        'name' => 'Black Seeds',
        'usda_food_category' => 'Spices and Herbs',
    ]);

    expect(KitchenSpoonPresentation::appliesTo($seeds))->toBeTrue()
        ->and(KitchenSpoonPresentation::labelForGrams($seeds, 3.0))->toBe('½ tsp')
        ->and(KitchenSpoonPresentation::formatTierLine($seeds, 3.0, '3'))
        ->toBe('Black Seeds — 3g (½ tsp)')
        ->and(KitchenSpoonPresentation::formatLibraryLine($seeds, 3.0, '3'))
        ->toBe('3g (½ tsp) Black Seeds');
});

test('sea salt pinches stay kitchen-friendly', function () {
    $salt = new Ingredient([
        'name' => 'Sea Salt',
        'usda_food_category' => 'Spices and Herbs',
    ]);

    expect(KitchenSpoonPresentation::labelForGrams($salt, 0.5))->toBe('a pinch')
        ->and(KitchenSpoonPresentation::labelForGrams($salt, 0.8))->toBe('¼ tsp')
        ->and(KitchenSpoonPresentation::labelForGrams($salt, 1.0))->toBe('¼ tsp')
        ->and(KitchenSpoonPresentation::labelForGrams($salt, 2.0))->toBe('¼ tsp')
        ->and(KitchenSpoonPresentation::formatLibraryLine($salt, 0.2, '0.2'))->toBe('a pinch Sea Salt')
        ->and(KitchenSpoonPresentation::formatLibraryLine($salt, 1.0, '1'))->toBe('¼ tsp Sea Salt')
        ->and(KitchenSpoonPresentation::smallMeasureLine($salt, 3.0))->toBeNull();
});

test('small dry spices and powders use a pinch or a quarter teaspoon', function (string $name, string $category) {
    $ingredient = new Ingredient([
        'name' => $name,
        'usda_food_category' => $category,
    ]);

    expect(KitchenSpoonPresentation::labelForGrams($ingredient, 0.3))->toBe('a pinch')
        ->and(KitchenSpoonPresentation::labelForGrams($ingredient, 0.79))->toBe('a pinch')
        ->and(KitchenSpoonPresentation::labelForGrams($ingredient, 1.0))->toBe('¼ tsp')
        ->and(KitchenSpoonPresentation::labelForGrams($ingredient, 2.0))->toBe('¼ tsp');
})->with([
    ['Black Pepper', 'Spices'],
    ['Cinnamon', 'Spices'],
    ['Saffron Threads', 'Spices'],
    ['Baking Powder', 'Pantry'],
    ['Cacao Powder', 'Pantry'],
    ['Ground Ginger', 'Spices'],
    ['Oregano', 'Herbs'],
]);

test('small extracts and essences show as a few drops', function (string $name) {
    $ingredient = new Ingredient([
        'name' => $name,
        'usda_food_category' => 'Pantry',
    ]);

    expect(KitchenSpoonPresentation::labelForGrams($ingredient, 0.3))->toBe('a few drops')
        ->and(KitchenSpoonPresentation::labelForGrams($ingredient, 0.9))->toBe('a few drops')
        ->and(KitchenSpoonPresentation::labelForGrams($ingredient, 1.0))->toBe('¼ tsp')
        ->and(KitchenSpoonPresentation::formatTierLine($ingredient, 0.3, '0.3'))
        ->toBe('a few drops '.$name);
})->with([
    'Vanilla Extract',
    'Almond Extract',
    'Rose Essence',
]);

test('small spice blend bases keep their base line and add a kitchen cue', function () {
    $blend = new Ingredient([
        'name' => 'Ras El Hanout (Base)',
        'usda_food_category' => 'Base Ingredient',
    ]);

    expect(RawPrepIngredientPresentation::formatBaseLine(2.0, '2', $blend))->toStartWith('¼ tsp Ras El Hanout')
        ->and(RawPrepIngredientPresentation::formatBaseLine(10.0, '10', $blend))->toStartWith('10g Ras El Hanout');
});

test('small raw garlic amounts show as clove counts', function () {
    $garlic = new Ingredient([
        'name' => 'Garlic (Raw)',
        'usda_food_category' => 'Vegetables',
    ]);

    expect(KitchenSpoonPresentation::labelForGrams($garlic, 1.0))->toBe('½ clove')
        ->and(KitchenSpoonPresentation::labelForGrams($garlic, 2.0))->toBe('½ clove')
        ->and(KitchenSpoonPresentation::labelForGrams($garlic, 3.0))->toBe('1 clove')
        ->and(KitchenSpoonPresentation::labelForGrams($garlic, 5.0))->toBe('1 clove')
        ->and(KitchenSpoonPresentation::labelForGrams($garlic, 10.0))->toBeNull()
        ->and(KitchenSpoonPresentation::formatLibraryLine($garlic, 2.0, '2'))->toBe('½ clove Garlic (Raw)')
        ->and(KitchenSpoonPresentation::formatLibraryLine($garlic, 5.0, '5'))->toBe('1 clove Garlic (Raw)')
        ->and(KitchenSpoonPresentation::smallMeasureLine($garlic, 6.0))->toBeNull();
});

test('small sesame seed amounts show as a quarter teaspoon', function () {
    $sesame = new Ingredient([
        'name' => 'Sesame Seeds',
        'usda_food_category' => 'Fats/Nuts',
    ]);

    expect(KitchenSpoonPresentation::labelForGrams($sesame, 0.5))->toBe('¼ tsp')
        ->and(KitchenSpoonPresentation::labelForGrams($sesame, 2.0))->toBe('¼ tsp')
        ->and(KitchenSpoonPresentation::labelForGrams($sesame, 5.0))->toBeNull()
        ->and(KitchenSpoonPresentation::formatLibraryLine($sesame, 2.0, '2'))->toBe('¼ tsp Sesame Seeds');
});

test('client cue bands match the server kitchen cues', function (string $name, string $category) {
    $ingredient = new Ingredient(['name' => $name, 'usda_food_category' => $category]);
    $bands = KitchenSpoonPresentation::smallMeasureBands($ingredient);

    foreach ([0.2, 0.79, 0.8, 0.9, 1.0, 2.0, 3.0, 5.0, 6.0] as $grams) {
        $band = collect($bands)->first(fn (array $band): bool => $band['below'] !== null
            ? $grams < $band['below']
            : $grams <= $band['upTo']);

        expect($band !== null ? $band['label'].' '.$name : null)
            ->toBe(KitchenSpoonPresentation::smallMeasureLine($ingredient, $grams));
    }
})->with([
    ['Cinnamon', 'Spices'],
    ['Vanilla Extract', 'Pantry'],
    ['Garlic (Raw)', 'Vegetables'],
    ['Sesame Seeds', 'Fats/Nuts'],
    ['Olive Oil', 'Fats'],
    ['Cauliflower', 'Vegetables'],
    ['Vanilla Pods', 'Spices'],
]);

test('teaspoon labels never drop below a quarter teaspoon', function () {
    expect(KitchenSpoonPresentation::formatTeaspoonLabel(0.125))->toBe('¼ tsp')
        ->and(KitchenSpoonPresentation::formatTeaspoonLabel(KitchenSpoonPresentation::snapKitchenTeaspoons(0.125)))->toBe('¼ tsp');
});

test('olive oil grams get a teaspoon label', function () {
    $oil = new Ingredient([
        'name' => 'Olive Oil (Extra Virgin)',
        'usda_food_category' => 'Fats',
        'density' => 0.92,
    ]);

    // 5 g ≈ 5.4 ml ≈ 1 tsp
    expect(KitchenSpoonPresentation::labelForGrams($oil, 5.0))->toBe('1 tsp')
        ->and(KitchenSpoonPresentation::formatLibraryLine($oil, 5.0, '5'))
        ->toBe('5g (1 tsp) Olive Oil (Extra Virgin)');

    // 13.8 g ≈ 15 ml ≈ 1 tbsp
    expect(KitchenSpoonPresentation::labelForGrams($oil, 13.8))->toBe('1 tbsp')
        ->and(KitchenSpoonPresentation::formatLibraryLine($oil, 13.8, '13.8'))
        ->toBe('13.8g (1 tbsp) Olive Oil (Extra Virgin)');
});

test('dressings and pastes use spoon labels', function () {
    $dressing = new Ingredient([
        'name' => 'Lemon-Tahini Dressing (Base)',
        'usda_food_category' => 'Fats',
        'density' => 1.0,
    ]);
    $paste = new Ingredient([
        'name' => 'Harissa Paste (Base)',
        'usda_food_category' => 'Condiments',
        'density' => 1.1,
    ]);

    expect(KitchenSpoonPresentation::appliesTo($dressing))->toBeTrue()
        ->and(KitchenSpoonPresentation::labelForGrams($dressing, 20.0))->toBe('1½ tbsp')
        ->and(KitchenSpoonPresentation::labelForGrams($paste, 10.0))->toBe('2 tsp');
});

test('water volumes promote to cups', function () {
    $water = new Ingredient([
        'name' => 'Water (Filtered)',
        'usda_food_category' => 'Liquids',
        'density' => 1.0,
    ]);

    expect(KitchenSpoonPresentation::labelForGrams($water, 120.0))->toBe('½ cup')
        ->and(KitchenSpoonPresentation::formatTierLine($water, 120.0, '120'))
        ->toBe('Water (Filtered) — 120g (½ cup)');
});

test('fresh herbs get teaspoon labels', function () {
    $dill = new Ingredient([
        'name' => 'Dill (Fresh)',
        'usda_food_category' => 'Vegetables',
    ]);

    expect(KitchenSpoonPresentation::appliesTo($dill))->toBeTrue()
        ->and(KitchenSpoonPresentation::labelForGrams($dill, 5.0))->toBe('1 tbsp');
});

test('fresh chillies get teaspoon labels', function () {
    $chillies = new Ingredient([
        'name' => 'Red Thai Chillies',
        'usda_food_category' => 'Vegetables',
    ]);

    expect(KitchenSpoonPresentation::appliesTo($chillies))->toBeTrue()
        ->and(KitchenSpoonPresentation::labelForGrams($chillies, 2.0))->toBe('¼ tsp')
        ->and(KitchenSpoonPresentation::labelForGrams($chillies, 3.0))->toBe('1½ tsp')
        ->and(KitchenSpoonPresentation::formatTierLine($chillies, 2.0, '2'))
        ->toBe('¼ tsp Red Thai Chillies');
});

test('bulk vegetables do not get spoon labels', function () {
    $cauliflower = new Ingredient([
        'name' => 'Cauliflower',
        'usda_food_category' => 'Vegetables',
    ]);

    expect(KitchenSpoonPresentation::appliesTo($cauliflower))->toBeFalse()
        ->and(KitchenSpoonPresentation::labelForGrams($cauliflower, 150.0))->toBeNull()
        ->and(KitchenSpoonPresentation::appendToGrams('150g', $cauliflower, 150.0))->toBe('150g');
});
