<?php

use App\Services\NutrientDenseFermentedRecipeRefiner;

test('tahini purslane pepper salad uses sesame seeds without pumpkin seeds', function (): void {
    $definitions = (new ReflectionClass(NutrientDenseFermentedRecipeRefiner::class))
        ->getMethod('recipeDefinitions')
        ->invoke(new NutrientDenseFermentedRecipeRefiner);

    $name = NutrientDenseFermentedRecipeRefiner::TAHINI_PURSLANE_PEPPER_SALAD_NAME;
    $ingredients = $definitions[$name]['ingredients'];

    expect($ingredients)->toHaveKey('Sesame Seeds')
        ->and($ingredients)->toHaveKey('Pumpkin Seeds')
        ->and((float) $ingredients['Sesame Seeds'])->toBe(8.0)
        ->and((float) $ingredients['Pumpkin Seeds'])->toBe(8.0)
        ->and((float) $ingredients['Lemon-Tahini Dressing (Base)'])->toBe(20.0)
        ->and($definitions[$name]['highlight'])
        ->toContain('sesame')
        ->and($definitions[$name]['highlight'])
        ->toContain('pumpkin');
});
