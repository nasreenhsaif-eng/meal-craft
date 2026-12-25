<?php

use App\Enums\MealLibraryKey;
use App\Enums\MealPlanLibraryCategory;
use App\Enums\MealPlanSchemaType;
use App\Enums\MealPlanSlotType;
use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Models\Meal;
use App\Models\MealPlan;
use App\Services\KetobioticWeeklyMealPlanBuilder;
use App\Services\KetobioticWeeklyRotationSchedule;

function seedKetobioticWeeklyPlanDeck(): void
{
    foreach (KetobioticWeeklyRotationSchedule::allScheduledMealIds() as $mealId) {
        Meal::factory()->tiers()->create([
            'id' => $mealId,
            'name' => KetobioticWeeklyRotationSchedule::mealNameForId($mealId),
            'category' => RecipeCategory::Meal,
            'meal_type' => MealType::Main,
            'total_calories' => 360,
            'total_protein' => 30,
            'total_carbs' => 12,
            'total_fat' => 22,
            'total_sugar' => 3,
            'library_sort_order' => $mealId,
        ]);
    }
}

test('ketobiotic weekly plan builder creates seven day rotating menus from tiers ids only', function (): void {
    seedKetobioticWeeklyPlanDeck();

    Meal::factory()->create([
        'name' => 'Gouda & Spinach Scramble',
        'category' => RecipeCategory::Breakfast,
        'meal_type' => MealType::Breakfast,
        'library_key' => MealLibraryKey::Classic,
        'total_calories' => 300,
    ]);

    $result = app(KetobioticWeeklyMealPlanBuilder::class)->build();
    $plan = $result['plan'];
    $slotsPerDay = count(MealPlanSlotType::daySlotTemplate());

    expect($plan->schema_type)->toBe(MealPlanSchemaType::WeeklyStructured)
        ->and($plan->name)->toBe(KetobioticWeeklyMealPlanBuilder::PLAN_NAME)
        ->and($plan->plan_category)->toBe(MealPlanLibraryCategory::Ketobiotic)
        ->and($plan->dietProtocol()->value)->toBe('ketobiotic')
        ->and($slotsPerDay)->toBe(14)
        ->and($result['slots'])->toBe(7 * $slotsPerDay)
        ->and($plan->dayMeals()->count())->toBe($result['slots'] * 2);

    $dayOneBreakfast = $plan->dayMeals()
        ->where('day_number', 1)
        ->where('slot_type', MealPlanSlotType::Breakfast->value)
        ->where('slot_index', 1)
        ->where('is_option_b', false)
        ->first();

    $dayOneChia = $plan->dayMeals()
        ->where('day_number', 1)
        ->where('slot_type', MealPlanSlotType::Breakfast->value)
        ->where('slot_index', 2)
        ->where('is_option_b', false)
        ->first();

    expect($dayOneBreakfast?->meal_id)->toBe(415)
        ->and($dayOneBreakfast?->meal?->library_key)->toBe(MealLibraryKey::Tiers)
        ->and($dayOneChia?->meal_id)->toBe(433);

    foreach (range(1, 7) as $day) {
        $scheduledIds = $plan->dayMeals()
            ->where('day_number', $day)
            ->where('is_option_b', false)
            ->pluck('meal_id')
            ->all();

        foreach (KetobioticWeeklyRotationSchedule::excludedMealIds() as $excludedId) {
            expect($scheduledIds)->not->toContain($excludedId);
        }
    }
});

test('ketobiotic weekly plan stores 20/10/70 macro targets from the ketobiotic preset', function (): void {
    seedKetobioticWeeklyPlanDeck();

    $builder = app(KetobioticWeeklyMealPlanBuilder::class);
    [$dailyProtein, $dailyCarbs, $dailyFat] = $builder->referenceDailyMacros();
    $result = $builder->build();
    $plan = $result['plan'];

    expect($dailyProtein)->toBe(75.0)
        ->and($dailyCarbs)->toBe(37.5)
        ->and($dailyFat)->toBe(116.67)
        ->and((float) $plan->target_total_calories / 7)->toBe(KetobioticWeeklyMealPlanBuilder::REFERENCE_DAILY_CALORIES)
        ->and((float) $plan->target_total_protein_g / 7)->toBe($dailyProtein)
        ->and((float) $plan->target_total_carbs_g / 7)->toBe($dailyCarbs)
        ->and((float) $plan->target_total_fat_g / 7)->toBe($dailyFat);
});

test('ketobiotic weekly plan builder refuses classic fallback when a tiers id is missing', function (): void {
    seedKetobioticWeeklyPlanDeck();

    Meal::query()->where('id', 333)->delete();

    Meal::factory()->create([
        'name' => 'Pan Seared Hamour',
        'library_key' => MealLibraryKey::Classic,
    ]);

    expect(fn () => app(KetobioticWeeklyMealPlanBuilder::class)->build())
        ->toThrow(InvalidArgumentException::class);
});

test('ketobiotic dry-run preview reports daily macros without writing a plan', function (): void {
    seedKetobioticWeeklyPlanDeck();

    $preview = app(KetobioticWeeklyMealPlanBuilder::class)->previewDailyMacrosAtReferenceTier();

    expect($preview['days'])->toHaveCount(7)
        ->and($preview['average']['kcal'])->toBeGreaterThan(0)
        ->and(MealPlan::query()->where('name', KetobioticWeeklyMealPlanBuilder::PLAN_NAME)->exists())->toBeFalse();
});

test('rebuilding ketobiotic weekly plan replaces the existing plan with the same name', function (): void {
    seedKetobioticWeeklyPlanDeck();

    $first = app(KetobioticWeeklyMealPlanBuilder::class)->build();
    $second = app(KetobioticWeeklyMealPlanBuilder::class)->build();

    expect(MealPlan::query()->where('name', KetobioticWeeklyMealPlanBuilder::PLAN_NAME)->count())->toBe(1)
        ->and($second['plan']->id)->not->toBe($first['plan']->id);
});
