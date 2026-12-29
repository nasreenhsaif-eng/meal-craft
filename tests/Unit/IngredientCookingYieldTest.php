<?php

use App\Models\Ingredient;
use App\Support\ChickenBreastYield;
use App\Support\IngredientCookingYield;
use App\Support\IngredientLibraryCategory;

test('chicken breast nutrition mass stays raw while cooked yield shrinks plated weight', function (): void {
    $chicken = new Ingredient([
        'name' => ChickenBreastYield::RAW_INGREDIENT_NAME,
        'calories' => 120,
        'usda_food_category' => 'Proteins',
    ]);

    expect(IngredientCookingYield::nutritionMassGrams($chicken, 100))->toBe(100.0)
        ->and(IngredientCookingYield::estimatedCookedGrams($chicken, 100))->toBe(75.0)
        ->and(IngredientCookingYield::amountStateLabel($chicken))->toBe('raw, before cooking');
});

test('dry french lentils with cooked macros scale nutrition mass by yield', function (): void {
    $lentils = new Ingredient([
        'name' => 'French Lentils',
        'calories' => 116,
        'usda_food_category' => 'Legumes',
    ]);

    expect(IngredientCookingYield::nutritionMassGrams($lentils, 60))->toBe(150.0)
        ->and(IngredientCookingYield::estimatedCookedGrams($lentils, 60))->toBe(150.0)
        ->and(IngredientCookingYield::amountStateLabel($lentils))->toBe('dry weight');
});

test('dry basmati with dry macros keeps nutrition mass and expands plated yield', function (): void {
    $rice = new Ingredient([
        'name' => 'Basmati White',
        'calories' => 356,
        'usda_food_category' => 'Grains',
    ]);

    expect(IngredientCookingYield::nutritionMassGrams($rice, 50))->toBe(50.0)
        ->and(IngredientCookingYield::estimatedCookedGrams($rice, 50))->toBe(130.0)
        ->and(IngredientCookingYield::amountStateLabel($rice))->toBe('dry weight');
});

test('canned sardines use drained weight without raw cooking yield', function (): void {
    $sardines = new Ingredient([
        'name' => 'Sardines (Canned)',
        'calories' => 208,
        'usda_food_category' => 'Proteins',
    ]);

    expect(IngredientCookingYield::isCannedIngredient($sardines))->toBeTrue()
        ->and(IngredientCookingYield::nutritionMassGrams($sardines, 100))->toBe(100.0)
        ->and(IngredientCookingYield::estimatedCookedGrams($sardines, 100))->toBe(100.0)
        ->and(IngredientCookingYield::amountStateLabel($sardines))->toBe('drained canned');
});

test('hamour and shrimp share the salmon raw fish yield curve', function (): void {
    $hamour = new Ingredient([
        'name' => 'Hamour Fillet',
        'calories' => 92,
        'usda_food_category' => 'Proteins',
    ]);
    $shrimp = new Ingredient([
        'name' => 'Shrimp (Raw)',
        'calories' => 85,
        'usda_food_category' => 'Proteins',
    ]);

    expect(IngredientCookingYield::isRawFishProtein($hamour))->toBeTrue()
        ->and(IngredientCookingYield::isRawFishProtein($shrimp))->toBeTrue()
        ->and(IngredientCookingYield::estimatedCookedGrams($hamour, 100))->toBe(78.0)
        ->and(IngredientCookingYield::estimatedCookedGrams($shrimp, 100))->toBe(78.0)
        ->and(IngredientCookingYield::amountStateLabel($hamour))->toBe('raw, before cooking')
        ->and(IngredientCookingYield::amountStateLabel($shrimp))->toBe('raw, before cooking');
});

test('prepared base ingredients use finished grams without further yield conversion', function (): void {
    $base = new Ingredient([
        'name' => 'Steamed Basmati Rice (Base)',
        'calories' => 118,
        'usda_food_category' => IngredientLibraryCategory::BaseIngredient,
    ]);

    expect(IngredientCookingYield::isFinishedBaseComponent($base))->toBeTrue()
        ->and(IngredientCookingYield::nutritionMassGrams($base, 90))->toBe(90.0)
        ->and(IngredientCookingYield::estimatedCookedGrams($base, 90))->toBe(90.0)
        ->and(IngredientCookingYield::amountStateLabel($base))->toBe('cooked plated portion');
});

test('dressing bases are labeled prepared dressing not cooked plated', function (): void {
    $dressing = new Ingredient([
        'name' => 'Cilantro Lime Dressing (Base)',
        'calories' => 180,
        'usda_food_category' => IngredientLibraryCategory::BaseIngredient,
        'is_base_recipe' => true,
    ]);

    expect(IngredientCookingYield::amountStateLabel($dressing))->toBe('prepared dressing');
});

test('meal yield summary combines raw shrink and base finished grams', function (): void {
    $chicken = new Ingredient([
        'name' => ChickenBreastYield::RAW_INGREDIENT_NAME,
        'calories' => 120,
        'usda_food_category' => 'Proteins',
    ]);
    $base = new Ingredient([
        'name' => 'Yield Note Rice Base',
        'calories' => 118,
        'usda_food_category' => IngredientLibraryCategory::BaseIngredient,
    ]);

    $chicken->setRelation('pivot', (object) ['amount_grams' => 100]);
    $base->setRelation('pivot', (object) ['amount_grams' => 80]);

    $summary = IngredientCookingYield::mealYieldSummary([$chicken, $base]);

    expect($summary['estimated_cooked_grams'])->toBe(155.0)
        ->and($summary['raw_or_dry_input_grams'])->toBe(100.0)
        ->and($summary['finished_base_grams'])->toBe(80.0)
        ->and($summary['note'])->toContain('155')
        ->and($summary['note'])->not->toMatch('/\d+\.\d+/');
});

test('meal yield summary rounds display grams so notes never show decimals', function (): void {
    $chicken = new Ingredient([
        'name' => ChickenBreastYield::RAW_INGREDIENT_NAME,
        'calories' => 120,
        'usda_food_category' => 'Proteins',
    ]);
    $chia = new Ingredient([
        'name' => 'Chia Seeds',
        'calories' => 486,
        'usda_food_category' => 'Fats/Nuts',
    ]);
    $base = new Ingredient([
        'name' => 'Homemade Coconut Milk (Base)',
        'calories' => 180,
        'usda_food_category' => IngredientLibraryCategory::BaseIngredient,
    ]);

    $chicken->setRelation('pivot', (object) ['amount_grams' => 101]);
    $chia->setRelation('pivot', (object) ['amount_grams' => 8.2]);
    $base->setRelation('pivot', (object) ['amount_grams' => 60]);

    $chickenSummary = IngredientCookingYield::mealYieldSummary([$chicken]);
    $chiaSummary = IngredientCookingYield::mealYieldSummary([$chia, $base]);

    expect($chickenSummary['estimated_cooked_grams'])->toBe(75.0)
        ->and($chickenSummary['raw_or_dry_input_grams'])->toBe(100.0)
        ->and($chickenSummary['note'])->toContain('Estimated cooked yield: 75 g')
        ->and($chickenSummary['note'])->not->toMatch('/\d+\.\d+/')
        ->and($chiaSummary['estimated_cooked_grams'])->toBe(70.0)
        ->and($chiaSummary['raw_or_dry_input_grams'])->toBe(8.0)
        ->and($chiaSummary['note'])->toContain('Estimated cooked yield: 70 g')
        ->and($chiaSummary['note'])->not->toMatch('/\d+\.\d+/');
});
