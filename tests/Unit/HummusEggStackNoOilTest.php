<?php

use App\Services\BalancedEggBreakfastRecipeRefiner;
use App\Services\NutrientDenseEggBreakfastRecipeRefiner;
use App\Support\MealLibraryRefinerOverrides;

test('hummus egg stack sautés spinach in olive oil', function (): void {
    foreach ([
        NutrientDenseEggBreakfastRecipeRefiner::class => 5.0,
        BalancedEggBreakfastRecipeRefiner::class => 5.0,
    ] as $refinerClass => $oilGrams) {
        $definitions = (new ReflectionClass($refinerClass))
            ->getMethod('recipeDefinitions')
            ->invoke(new $refinerClass);

        expect($definitions['Hummus Egg Stack']['ingredients'])->toHaveKey('Olive Oil')
            ->and((float) $definitions['Hummus Egg Stack']['ingredients']['Olive Oil'])->toBe($oilGrams)
            ->and($definitions['Hummus Egg Stack']['highlight'])->toContain('Soft-boiled eggs')
            ->and($definitions['Hummus Egg Stack']['highlight'])->toContain('sautéed');
    }
});

test('hummus egg stack library override sautés spinach in olive oil', function (): void {
    $override = MealLibraryRefinerOverrides::all()['Hummus Egg Stack'] ?? null;

    expect($override)->not->toBeNull()
        ->and($override['ingredients'])->toHaveKey('Olive Oil')
        ->and((float) $override['ingredients']['Olive Oil'])->toBe(5.0)
        ->and($override['instructions'])->toContain('olive oil');
});
