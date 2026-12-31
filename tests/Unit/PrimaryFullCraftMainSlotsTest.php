<?php

use App\Enums\DietProtocol;
use App\Models\CustomerProfile;
use App\Support\PrimaryFullCraftMainSlots;

test('balanced protocol uses chicken plate and fish primary main slots', function (): void {
    expect(PrimaryFullCraftMainSlots::forProtocol(DietProtocol::Balanced))->toBe([2, 4])
        ->and(PrimaryFullCraftMainSlots::forProtocol(null))->toBe([2, 4]);
});

test('nutrient dense protocol uses chicken plate and liver primary main slots', function (): void {
    expect(PrimaryFullCraftMainSlots::forProtocol(DietProtocol::NutrientDense))->toBe([2, 5]);
});

test('ketobiotic protocol uses beef and chicken salad primary main slots', function (): void {
    expect(PrimaryFullCraftMainSlots::forProtocol(DietProtocol::Ketobiotic))->toBe([1, 3]);
});

test('profile diet protocol drives primary main slots', function (): void {
    $balanced = new CustomerProfile(['diet_protocol' => 'balanced']);
    $dense = new CustomerProfile(['diet_protocol' => 'nutrient_dense']);
    $ketobiotic = new CustomerProfile(['diet_protocol' => 'ketobiotic']);

    expect(PrimaryFullCraftMainSlots::forProfile($balanced))->toBe([2, 4])
        ->and(PrimaryFullCraftMainSlots::isPrimarySlot(4, $balanced))->toBeTrue()
        ->and(PrimaryFullCraftMainSlots::isPrimarySlot(5, $balanced))->toBeFalse()
        ->and(PrimaryFullCraftMainSlots::forProfile($dense))->toBe([2, 5])
        ->and(PrimaryFullCraftMainSlots::isPrimarySlot(5, $dense))->toBeTrue()
        ->and(PrimaryFullCraftMainSlots::isPrimarySlot(3, $dense))->toBeFalse()
        ->and(PrimaryFullCraftMainSlots::forProfile($ketobiotic))->toBe([1, 3])
        ->and(PrimaryFullCraftMainSlots::isPrimarySlot(1, $ketobiotic))->toBeTrue();
});
