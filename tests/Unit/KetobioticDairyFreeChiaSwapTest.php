<?php

use App\Enums\DietProtocol;
use App\Models\CustomerProfile;
use App\Models\Meal;
use App\Support\ChiaDessertMeals;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('dairy-free ketobiotic profiles get the honey-free tiers chia versions', function (string $greekName, string $variantName) {
    $greek = Meal::factory()->tiers()->create(['name' => $greekName]);
    Meal::factory()->create(['name' => ChiaDessertMeals::coconutVariantMealName($greekName)]);
    $variant = Meal::factory()->tiers()->create(['name' => $variantName]);

    $profile = new CustomerProfile([
        'diet_protocol' => DietProtocol::Ketobiotic->value,
        'food_filters' => ['dairy'],
    ]);

    expect(ChiaDessertMeals::resolveMealForProfile($greek, $profile)->id)->toBe($variant->id);
})->with([
    ['Spiced Crunch Greek Yogurt Chia Pudding', 'Spiced Crunch Coconut Chia Pudding'],
    ['Cacao & Almond Greek Yogurt Chia', 'Cacao & Almond Chia Pudding'],
]);

test('dairy-free ketobiotic profiles never fall back to classic chia meals', function () {
    $greek = Meal::factory()->tiers()->create(['name' => 'Blueberry Walnut Greek Yogurt Chia Pudding']);
    Meal::factory()->create(['name' => 'Blueberry Walnut Chia Pudding']);

    $profile = new CustomerProfile([
        'diet_protocol' => DietProtocol::Ketobiotic->value,
        'food_filters' => ['dairy'],
    ]);

    expect(ChiaDessertMeals::resolveMealForProfile($greek, $profile)->id)->toBe($greek->id);
});

test('ketobiotic profiles that eat dairy keep the greek yogurt chia meal', function () {
    $profile = new CustomerProfile([
        'diet_protocol' => DietProtocol::Ketobiotic->value,
        'food_filters' => [],
    ]);

    expect(ChiaDessertMeals::resolveMealNameForProfile('Spiced Crunch Greek Yogurt Chia Pudding', $profile))
        ->toBe('Spiced Crunch Greek Yogurt Chia Pudding');
});
