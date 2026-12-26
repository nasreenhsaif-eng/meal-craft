<?php

use App\Enums\MealPlanSlotType;
use App\Services\NutrientDenseWeeklyRotationSchedule;
use App\Support\MealTiersLibraryExclusions;

test('nutrient dense rotation assigns fish daily on main slot 4', function (): void {
    foreach (range(1, 7) as $day) {
        $main = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 4);

        expect($main)->toBeIn(NutrientDenseWeeklyRotationSchedule::FISH_MAINS);
    }
});

test('nutrient dense rotation includes fermented anchor every day', function (): void {
    foreach (range(1, 7) as $day) {
        expect(NutrientDenseWeeklyRotationSchedule::fermentedAnchorForDay($day))->not->toBe('');
    }
});

test('nutrient dense dessert rotation uses baked goods daily', function (): void {
    foreach (range(1, 7) as $day) {
        $dessert = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Dessert, 1);

        expect($dessert)->toBeIn(NutrientDenseWeeklyRotationSchedule::BAKED_DESSERTS)
            ->and($dessert)->not->toContain('Chia');
    }

    expect(NutrientDenseWeeklyRotationSchedule::mealNameForDay(1, MealPlanSlotType::Dessert, 1))
        ->toBe('Chocolate Orange Brownie');
});

test('nutrient dense baked desserts are unique once per week', function (): void {
    $desserts = NutrientDenseWeeklyRotationSchedule::NUTRIENT_DENSE_DESSERTS;
    $weekdayBaked = [];

    foreach (range(1, 7) as $day) {
        $weekdayBaked[] = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Dessert, 1);
    }

    expect($desserts)->toHaveCount(7)
        ->and(array_unique($desserts))->toHaveCount(7)
        ->and($weekdayBaked)->toHaveCount(7)
        ->and(array_unique($weekdayBaked))->toHaveCount(7)
        ->and($weekdayBaked)->toBe($desserts)
        ->and($weekdayBaked[5])->toBe('Apple Pie Balls')
        ->and($weekdayBaked[6])->toBe('Banana Blueberry Balls');
});

test('nutrient dense breakfast slot two rotates greek yogurt chia puddings', function (): void {
    foreach (range(1, 7) as $day) {
        $breakfast = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Breakfast, 2);

        expect($breakfast)->toBeIn(NutrientDenseWeeklyRotationSchedule::CHIA_DESSERTS)
            ->and($breakfast)->toContain('Greek Yogurt');
    }

    expect(NutrientDenseWeeklyRotationSchedule::mealNameForDay(1, MealPlanSlotType::Breakfast, 2))
        ->toBe('Blueberry Walnut Greek Yogurt Chia Pudding');
});

test('egg mains appear at most three days per week in rotation', function (): void {
    $eggMainDays = 0;

    foreach (range(1, 7) as $day) {
        foreach (range(1, 6) as $slot) {
            $name = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, $slot);

            if (NutrientDenseWeeklyRotationSchedule::mainContainsEgg($name)) {
                $eggMainDays++;
            }
        }
    }

    expect($eggMainDays)->toBeLessThanOrEqual(3);
});

test('day slot template includes six main meal slots', function (): void {
    $mainSlots = array_values(array_filter(
        MealPlanSlotType::daySlotTemplate(),
        static fn (array $slot): bool => $slot[0] === MealPlanSlotType::Main,
    ));

    expect($mainSlots)->toHaveCount(6)
        ->and(array_column($mainSlots, 1))->toBe([1, 2, 3, 4, 5, 6]);
});

test('nutrient dense beef mains rotate on slot one with no back-to-back repeats', function (): void {
    $beefMains = [];

    foreach (range(1, 7) as $day) {
        $beefMains[] = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 1);
    }

    expect($beefMains)->toBe(NutrientDenseWeeklyRotationSchedule::BEEF_MAINS)
        ->and($beefMains[0])->toBe('Eggplant & Ground Beef Stew w Quinoa Bread');

    foreach (range(1, 6) as $index) {
        expect($beefMains[$index])->not->toBe($beefMains[$index - 1])
            ->and($beefMains[$index - 1])->toBeIn(NutrientDenseWeeklyRotationSchedule::BEEF_MAIN_POOL);
    }

    expect($beefMains[6])->toBeIn(NutrientDenseWeeklyRotationSchedule::BEEF_MAIN_POOL)
        ->and($beefMains[6])->not->toBe($beefMains[0]);
});

test('nutrient dense main slot one stays liver-free while slot five keeps liver rotation', function (): void {
    foreach (range(1, 7) as $day) {
        $liver = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 5);
        $beef = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 1);

        expect($liver)->toBeIn(NutrientDenseWeeklyRotationSchedule::LIVER_MAINS)
            ->and($beef)->toBeIn(NutrientDenseWeeklyRotationSchedule::BEEF_MAIN_POOL)
            ->and(str_contains(strtolower($beef), 'liver'))->toBeFalse();
    }
});

test('nutrient dense vegan mains rotate daily on slot six with no back-to-back repeats', function (): void {
    $veganMains = [];

    foreach (range(1, 7) as $day) {
        $veganMains[] = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 6);
    }

    expect($veganMains)->toBe(NutrientDenseWeeklyRotationSchedule::VEGAN_MAINS);

    foreach (range(1, 6) as $index) {
        expect($veganMains[$index])->not->toBe($veganMains[$index - 1])
            ->and($veganMains[$index - 1])->toBeIn(NutrientDenseWeeklyRotationSchedule::VEGAN_MAIN_POOL);
    }

    expect($veganMains[6])->toBeIn(NutrientDenseWeeklyRotationSchedule::VEGAN_MAIN_POOL)
        ->and($veganMains[6])->not->toBe($veganMains[0]);
});

test('nutrient dense rotation assigns one main from each category every day', function (): void {
    $chickenMeals = [];
    $chickenSalads = [];
    $fishMains = [];
    $liverMains = [];

    foreach (range(1, 7) as $day) {
        $beef = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 1);
        $chicken = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 2);
        $chickenSalad = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 3);
        $fish = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 4);
        $liver = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 5);
        $vegan = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 6);

        expect($beef)->toBeIn(NutrientDenseWeeklyRotationSchedule::BEEF_MAIN_POOL)
            ->and($chicken)->toBeIn(NutrientDenseWeeklyRotationSchedule::CHICKEN_PLATE_MAINS)
            ->and($chickenSalad)->toBeIn(NutrientDenseWeeklyRotationSchedule::CHICKEN_SALAD_MAINS)
            ->and($fish)->toBeIn(NutrientDenseWeeklyRotationSchedule::FISH_MAINS)
            ->and($liver)->toBeIn(NutrientDenseWeeklyRotationSchedule::LIVER_MAINS)
            ->and($vegan)->toBeIn(NutrientDenseWeeklyRotationSchedule::VEGAN_MAIN_POOL);

        $chickenMeals[] = $chicken;
        $chickenSalads[] = $chickenSalad;
        $fishMains[] = $fish;
        $liverMains[] = $liver;
    }

    expect(array_unique($chickenMeals))->toHaveCount(7)
        ->and(array_unique($chickenSalads))->toHaveCount(7)
        ->and(array_unique($fishMains))->toHaveCount(7)
        ->and(array_unique($liverMains))->toHaveCount(7);
});

test('friday fish main is pan seared hamour', function (): void {
    expect(NutrientDenseWeeklyRotationSchedule::mealNameForDay(6, MealPlanSlotType::Main, 4))
        ->toBe('Pan Seared Hamour');
});

test('micro-dense side salads rotate daily without repeating within the week', function (): void {
    $salads = [];

    foreach (range(1, 7) as $day) {
        $salads[] = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Salad, 1);
    }

    expect($salads)->toHaveCount(7)
        ->and(array_unique($salads))->toHaveCount(7)
        ->and($salads[0])->toBe('Kimchi Purslane Side Salad')
        ->and($salads[1])->toBe('Tahini Purslane Pepper Salad')
        ->and($salads[3])->toBe('Coconut Grapefruit Salad');
});

test('nutrient dense rotation does not schedule meals excluded from the Meal Tiers Library', function (): void {
    foreach (range(1, 7) as $day) {
        foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
            $name = NutrientDenseWeeklyRotationSchedule::mealNameForDay($day, $slotType, $slotIndex);

            expect(MealTiersLibraryExclusions::isExcluded($name))->toBeFalse();
        }
    }
});

test('nutrient dense saturday breakfast is the butternut squash frittata', function (): void {
    expect(NutrientDenseWeeklyRotationSchedule::mealNameForDay(6, MealPlanSlotType::Breakfast, 1))
        ->toBe('Butternut Squash Frittata');
});

test('nutrient dense rotation rejects a third dessert slot', function (): void {
    expect(fn () => NutrientDenseWeeklyRotationSchedule::mealNameForDay(1, MealPlanSlotType::Dessert, 3))
        ->toThrow(InvalidArgumentException::class);
});
