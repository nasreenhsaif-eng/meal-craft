<?php

use App\Models\Ingredient;
use App\Support\EggIngredientPresentation;
use App\Support\KitchenSpoonPresentation;
use App\Support\MealTiersLibraryPresentation;
use App\Support\VanillaPodPresentation;

test('vanilla pods display as quarter-pod counts', function (float $grams, string $line) {
    expect(VanillaPodPresentation::formatLine($grams))->toBe($line);
})->with([
    [0.3, '¼ vanilla pod (scraped seeds)'],
    [1.0, '¼ vanilla pod (scraped seeds)'],
    [2.0, '½ vanilla pod (scraped seeds)'],
    [4.0, '1 vanilla pod (scraped seeds)'],
    [6.0, '1½ vanilla pods (scraped seeds)'],
]);

test('vanilla pod names are recognised and extract is not', function () {
    expect(VanillaPodPresentation::isVanillaPodName('Vanilla Pods'))->toBeTrue()
        ->and(VanillaPodPresentation::isVanillaPodName('Vanilla Pod'))->toBeTrue()
        ->and(VanillaPodPresentation::isVanillaPodName('Vanilla Bean'))->toBeTrue()
        ->and(VanillaPodPresentation::isVanillaPodName('Vanilla Extract'))->toBeFalse();
});

test('recipe cards and shopping lists show vanilla pod counts', function () {
    $pod = new Ingredient([
        'name' => 'Vanilla Pods',
        'usda_food_category' => 'Spices',
    ]);

    expect(MealTiersLibraryPresentation::ingredientAmountLine($pod, 1.0))->toBe('¼ vanilla pod (scraped seeds)')
        ->and(KitchenSpoonPresentation::labelForGrams($pod, 1.0))->toBeNull()
        ->and(EggIngredientPresentation::formatShoppingAmount('Vanilla Pods', 2.0, '2 g'))->toBe('½ pod');
});
