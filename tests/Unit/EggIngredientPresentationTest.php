<?php

use App\Models\Ingredient;
use App\Support\EggIngredientPresentation;

test('formats whole egg counts without grams', function () {
    expect(EggIngredientPresentation::formatLine(50, '50'))
        ->toBe('1 egg');

    expect(EggIngredientPresentation::formatLine(100, '100'))
        ->toBe('2 eggs');

    expect(EggIngredientPresentation::formatLine(150, '150'))
        ->toBe('3 eggs');

    expect(EggIngredientPresentation::formatLine(200, '200'))
        ->toBe('4 eggs');
});

test('falls back to grams when the amount is not a clean multiple of 50 g', function () {
    expect(EggIngredientPresentation::formatLine(55, '55', 'Egg'))
        ->toBe('55g Egg');

    expect(EggIngredientPresentation::formatLine(110, '110', 'Egg'))
        ->toBe('110g Egg');
});

test('falls back to grams for partial egg amounts', function () {
    expect(EggIngredientPresentation::formatLine(25, '25', 'Egg'))
        ->toBe('25g Egg');

    expect(EggIngredientPresentation::formatLine(12.4, '12.4', 'Egg'))
        ->toBe('12.4g Egg');

    expect(EggIngredientPresentation::formatLine(5, '5', 'Egg'))
        ->toBe('5g Egg');
});

test('matches whole egg display names and excludes lookalikes', function () {
    expect(EggIngredientPresentation::isWholeEggDisplayName('Egg'))->toBeTrue()
        ->and(EggIngredientPresentation::isWholeEggDisplayName('Eggs (Large)'))->toBeTrue()
        ->and(EggIngredientPresentation::isWholeEggDisplayName('boiled egg'))->toBeTrue()
        ->and(EggIngredientPresentation::isWholeEggDisplayName('Eggplant'))->toBeFalse()
        ->and(EggIngredientPresentation::isWholeEggDisplayName('Egg White'))->toBeFalse()
        ->and(EggIngredientPresentation::isWholeEggDisplayName('Egg Yolk'))->toBeFalse()
        ->and(EggIngredientPresentation::isWholeEggDisplayName('Egg Noodle'))->toBeFalse();
});

test('keeps calculation matching limited to library whole-egg rows', function () {
    $egg = Ingredient::factory()->make(['name' => 'Egg']);
    $large = Ingredient::factory()->make(['name' => 'Eggs (Large)']);
    $white = Ingredient::factory()->make(['name' => 'Egg White']);

    expect(EggIngredientPresentation::isWholeEggIngredient($egg))->toBeTrue()
        ->and(EggIngredientPresentation::isWholeEggIngredient($large))->toBeTrue()
        ->and(EggIngredientPresentation::isWholeEggIngredient($white))->toBeFalse()
        ->and(EggIngredientPresentation::isEggWhiteIngredient($white))->toBeTrue();
});

test('formats shopping amounts as egg counts when the grams are a clean multiple', function () {
    expect(EggIngredientPresentation::formatShoppingAmount('Egg', 100, '100 g'))
        ->toBe('2 eggs')
        ->and(EggIngredientPresentation::formatShoppingAmount('Egg White', 100, '100 g'))
        ->toBe('100 g')
        ->and(EggIngredientPresentation::formatShoppingAmount('Egg', 55, '55 g'))
        ->toBe('55 g');
});
