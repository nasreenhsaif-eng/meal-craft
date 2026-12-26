<?php

use App\Enums\MealPlanSlotType;
use App\Services\KetobioticWeeklyRotationSchedule;

test('ketobiotic weekly rotation uses fourteen slots and honey-free chia in breakfast slot two', function (): void {
    expect(MealPlanSlotType::daySlotTemplate())->toHaveCount(14)
        ->and(KetobioticWeeklyRotationSchedule::mealIdForDay(1, MealPlanSlotType::Breakfast, 2))
        ->toBe(KetobioticWeeklyRotationSchedule::CHIA_BREAKFAST_ID)
        ->and(KetobioticWeeklyRotationSchedule::mealNameForDay(1, MealPlanSlotType::Breakfast, 2))
        ->toBe('Coconut Cacao Chia Pudding');

    foreach (range(1, 7) as $day) {
        expect(KetobioticWeeklyRotationSchedule::mealIdForDay($day, MealPlanSlotType::Breakfast, 2))
            ->toBe(433);
    }
});

test('ketobiotic weekly rotation excludes honey chia bowls and tier 3 mains', function (): void {
    $scheduled = KetobioticWeeklyRotationSchedule::allScheduledMealIds();

    foreach (KetobioticWeeklyRotationSchedule::excludedMealIds() as $excludedId) {
        expect($scheduled)->not->toContain($excludedId);
    }
});

test('ketobiotic weekly rotation excludes coconut grapefruit salad from the side rotation', function (): void {
    $scheduled = KetobioticWeeklyRotationSchedule::allScheduledMealIds();

    expect($scheduled)->not->toContain(361)
        ->and(KetobioticWeeklyRotationSchedule::mealIdForDay(7, MealPlanSlotType::Salad, 1))
        ->toBe(301)
        ->and(KetobioticWeeklyRotationSchedule::mealNameForDay(7, MealPlanSlotType::Salad, 1))
        ->toBe('Kimchi Purslane Side Salad')
        ->and(KetobioticWeeklyRotationSchedule::mealIdForDay(7, MealPlanSlotType::Salad, 2))
        ->toBe(KetobioticWeeklyRotationSchedule::CLASSIC_GARDEN_SALAD_ID);
});

test('ketobiotic weekly rotation includes every ketobiotic main', function (): void {
    $scheduled = KetobioticWeeklyRotationSchedule::allScheduledMealIds();

    foreach (KetobioticWeeklyRotationSchedule::KETOBIOTIC_MAIN_IDS as $mealId) {
        expect($scheduled)->toContain($mealId);
    }
});

test('ketobiotic weekly rotation pins the berry coconut salad and keeps chia out of desserts', function (): void {
    foreach (range(1, 7) as $day) {
        $dessertOne = KetobioticWeeklyRotationSchedule::mealIdForDay($day, MealPlanSlotType::Dessert, 1);
        $dessertTwo = KetobioticWeeklyRotationSchedule::mealIdForDay($day, MealPlanSlotType::Dessert, 2);

        expect($dessertOne)->toBe(KetobioticWeeklyRotationSchedule::BERRY_COCONUT_NUT_SALAD_ID)
            ->and($dessertTwo)->toBeIn(KetobioticWeeklyRotationSchedule::ROTATING_DESSERT_IDS)
            ->and($dessertOne)->not->toBe($dessertTwo)
            ->and($dessertTwo)->not->toBe(KetobioticWeeklyRotationSchedule::CHIA_BREAKFAST_ID);
    }

    expect(KetobioticWeeklyRotationSchedule::mealIdForDay(1, MealPlanSlotType::Dessert, 1))
        ->toBe(436)
        ->and(KetobioticWeeklyRotationSchedule::mealNameForDay(1, MealPlanSlotType::Dessert, 1))
        ->toBe('Berry, Coconut Meat & Nut Salad')
        ->and(KetobioticWeeklyRotationSchedule::mealIdForDay(1, MealPlanSlotType::Dessert, 2))
        ->toBe(426)
        ->and(KetobioticWeeklyRotationSchedule::mealNameForDay(1, MealPlanSlotType::Soup, 2))
        ->toBe('Bone Broth Cup');

    $dessertIds = [];

    foreach (range(1, 7) as $day) {
        $dessertIds[] = KetobioticWeeklyRotationSchedule::mealIdForDay($day, MealPlanSlotType::Dessert, 1);
        $dessertIds[] = KetobioticWeeklyRotationSchedule::mealIdForDay($day, MealPlanSlotType::Dessert, 2);
    }

    expect($dessertIds)->not->toContain(433);
});

test('ketobiotic weekly rotation schedules only ketobiotic mains and lower-carb soups', function (): void {
    $scheduled = KetobioticWeeklyRotationSchedule::allScheduledMealIds();
    $allowedMains = KetobioticWeeklyRotationSchedule::KETOBIOTIC_MAIN_IDS;
    $removed = [292, 313, 340, 319, 315, 375, 378, 407, 298];

    foreach (range(1, 7) as $day) {
        $dayMains = [];

        foreach (range(1, 6) as $slot) {
            $mealId = KetobioticWeeklyRotationSchedule::mealIdForDay($day, MealPlanSlotType::Main, $slot);
            expect($mealId)->toBeIn($allowedMains);
            $dayMains[] = $mealId;
        }

        expect($dayMains)->toHaveCount(count(array_unique($dayMains)));

        $soup = KetobioticWeeklyRotationSchedule::mealIdForDay($day, MealPlanSlotType::Soup, 1);
        expect($soup)->toBeIn(KetobioticWeeklyRotationSchedule::KETOBIOTIC_SOUP_IDS)
            ->and(KetobioticWeeklyRotationSchedule::mealIdForDay($day, MealPlanSlotType::Soup, 2))
            ->toBe(KetobioticWeeklyRotationSchedule::BONE_BROTH_ID);
    }

    foreach ($removed as $mealId) {
        expect($scheduled)->not->toContain($mealId);
    }
});

test('ketobiotic weekly rotation has no same-day option duplicates and no consecutive main repeats', function (): void {
    $previousMains = [];

    foreach (range(1, 7) as $day) {
        $dayIds = [];
        $dayMains = [];

        foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
            $mealId = KetobioticWeeklyRotationSchedule::mealIdForDay($day, $slotType, $slotIndex);
            $dayIds[] = $mealId;

            if ($slotType === MealPlanSlotType::Main) {
                $dayMains[] = $mealId;
            }
        }

        expect($dayIds)->toHaveCount(count(array_unique($dayIds)))
            ->and(array_intersect($previousMains, $dayMains))->toBe([]);

        $previousMains = $dayMains;
    }
});

test('ketobiotic weekly rotation rejects invalid days and slots', function (): void {
    expect(fn () => KetobioticWeeklyRotationSchedule::mealIdForDay(8, MealPlanSlotType::Breakfast, 1))
        ->toThrow(InvalidArgumentException::class)
        ->and(fn () => KetobioticWeeklyRotationSchedule::mealIdForDay(1, MealPlanSlotType::Dessert, 3))
        ->toThrow(InvalidArgumentException::class);
});
