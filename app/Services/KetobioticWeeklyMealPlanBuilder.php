<?php

namespace App\Services;

use App\Enums\MealPlanLibraryCategory;
use App\Enums\MealPlanSlotType;
use App\Models\Meal;
use App\Models\MealCalorieTier;
use App\Models\MealPlan;
use App\Models\MealPlanDayMeal;
use App\Support\CraftLibraryTierMap;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/**
 * Builds the production 7-day Ketobiotic weekly structured meal plan.
 *
 * Daily macro split (20% protein / 10% carbs / 70% fat) comes from
 * {@see referenceDailyMacros()} and customer onboarding — not enforced per meal.
 * Meal resolution is tiers-only: classic library fallback is not used.
 */
final class KetobioticWeeklyMealPlanBuilder
{
    public const PLAN_NAME = 'Ketobiotic Weekly Protocol';

    public const PLAN_GOAL = 'Low-carb, high-fat Ketobiotic meals from the live tiers library — seven distinct daily menus.';

    public const PROTOCOL_SLUG = 'ketobiotic';

    public const REFERENCE_DAILY_CALORIES = 1500.0;

    /**
     * @return array{plan: MealPlan, slots: int, refined_meals: list<string>}
     */
    public function build(): array
    {
        return DB::transaction(function (): array {
            $this->removeExistingPlan();

            [$dailyProtein, $dailyCarbs, $dailyFat] = $this->referenceDailyMacros();

            $slots = $this->buildSlotPayload();

            $plan = app(MealPlanService::class)->createWeeklyStructuredPlanFromScheduler(
                self::PLAN_NAME,
                self::PLAN_GOAL,
                MealPlanLibraryCategory::Ketobiotic,
                null,
                self::REFERENCE_DAILY_CALORIES,
                $dailyProtein,
                $dailyCarbs,
                $dailyFat,
                $slots,
            );

            return [
                'plan' => $plan,
                'slots' => count($slots),
                'refined_meals' => [],
            ];
        });
    }

    /**
     * @return list<array{day_number: int, slot_type: string, slot_index: int, meal_id: int}>
     */
    public function buildSlotPayload(): array
    {
        $mealsById = $this->resolveScheduledMeals();
        $slots = [];

        foreach (range(1, 7) as $dayNumber) {
            foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
                $mealId = KetobioticWeeklyRotationSchedule::mealIdForDay($dayNumber, $slotType, $slotIndex);
                $meal = $mealsById->get($mealId);

                if (! $meal instanceof Meal) {
                    throw new InvalidArgumentException("Scheduled tiers meal not found: {$mealId}");
                }

                $slots[] = [
                    'day_number' => $dayNumber,
                    'slot_type' => $slotType->value,
                    'slot_index' => $slotIndex,
                    'meal_id' => (int) $meal->id,
                ];
            }
        }

        return $slots;
    }

    /**
     * @return array{0: float, 1: float, 2: float} protein, carbs, fat (g/day)
     */
    public function referenceDailyMacros(): array
    {
        $preset = config('customer_nutrition.diet_protocol_macro_presets.ketobiotic', []);
        $cal = self::REFERENCE_DAILY_CALORIES;
        $proteinPct = (float) ($preset['protein_percentage'] ?? 20.0);
        $carbPct = (float) ($preset['carb_percentage'] ?? 10.0);
        $fatPct = (float) ($preset['fat_percentage'] ?? 70.0);

        return [
            round($cal * $proteinPct / 100.0 / 4.0, 2),
            round($cal * $carbPct / 100.0 / 4.0, 2),
            round($cal * $fatPct / 100.0 / 9.0, 2),
        ];
    }

    /**
     * Full Craft 1500 preview: breakfast slot 1 @ 300, mains 1+3 @ 400, salad 1, dessert 1.
     *
     * @return array{
     *     days: list<array{day_number: int, kcal: float, carbs_g: float, sugar_g: float, fat_g: float, protein_g: float}>,
     *     average: array{kcal: float, carbs_g: float, sugar_g: float, fat_g: float, protein_g: float}
     * }
     */
    public function previewDailyMacrosAtReferenceTier(): array
    {
        $mealsById = $this->resolveScheduledMeals();
        $map = CraftLibraryTierMap::row(CraftLibraryTierMap::DEFAULT_CRAFT, self::REFERENCE_DAILY_CALORIES);
        $days = [];

        foreach (range(1, 7) as $dayNumber) {
            $totals = [
                'kcal' => 0.0,
                'carbs_g' => 0.0,
                'sugar_g' => 0.0,
                'fat_g' => 0.0,
                'protein_g' => 0.0,
            ];

            $breakfast = $this->nutritionForMeal(
                $mealsById->get(KetobioticWeeklyRotationSchedule::mealIdForDay($dayNumber, MealPlanSlotType::Breakfast, 1)),
                (int) $map['breakfast'],
            );
            $mainOne = $this->nutritionForMeal(
                $mealsById->get(KetobioticWeeklyRotationSchedule::mealIdForDay($dayNumber, MealPlanSlotType::Main, 1)),
                (int) $map['main_each'],
            );
            $mainThree = $this->nutritionForMeal(
                $mealsById->get(KetobioticWeeklyRotationSchedule::mealIdForDay($dayNumber, MealPlanSlotType::Main, 3)),
                (int) $map['main_each'],
            );
            $salad = $this->nutritionForMeal(
                $mealsById->get(KetobioticWeeklyRotationSchedule::mealIdForDay($dayNumber, MealPlanSlotType::Salad, 1)),
                0,
            );
            $dessert = $this->nutritionForMeal(
                $mealsById->get(KetobioticWeeklyRotationSchedule::mealIdForDay($dayNumber, MealPlanSlotType::Dessert, 1)),
                0,
            );

            foreach ([$breakfast, $mainOne, $mainThree, $salad, $dessert] as $nutrition) {
                $totals['kcal'] += $nutrition['kcal'];
                $totals['carbs_g'] += $nutrition['carbs_g'];
                $totals['sugar_g'] += $nutrition['sugar_g'];
                $totals['fat_g'] += $nutrition['fat_g'];
                $totals['protein_g'] += $nutrition['protein_g'];
            }

            $days[] = [
                'day_number' => $dayNumber,
                'kcal' => round($totals['kcal'], 1),
                'carbs_g' => round($totals['carbs_g'], 1),
                'sugar_g' => round($totals['sugar_g'], 1),
                'fat_g' => round($totals['fat_g'], 1),
                'protein_g' => round($totals['protein_g'], 1),
            ];
        }

        $average = [
            'kcal' => 0.0,
            'carbs_g' => 0.0,
            'sugar_g' => 0.0,
            'fat_g' => 0.0,
            'protein_g' => 0.0,
        ];

        foreach ($days as $day) {
            foreach (array_keys($average) as $key) {
                $average[$key] += $day[$key];
            }
        }

        foreach ($average as $key => $value) {
            $average[$key] = round($value / 7, 1);
        }

        return [
            'days' => $days,
            'average' => $average,
        ];
    }

    /**
     * @return Collection<int, Meal>
     */
    private function resolveScheduledMeals(): Collection
    {
        $ids = KetobioticWeeklyRotationSchedule::allScheduledMealIds();
        $excluded = KetobioticWeeklyRotationSchedule::excludedMealIds();
        $blocked = array_values(array_intersect($ids, $excluded));

        if ($blocked !== []) {
            throw new InvalidArgumentException(
                'Ketobiotic schedule includes excluded meal IDs: '.implode(', ', $blocked),
            );
        }

        $meals = Meal::queryScheduledTiersMeals()
            ->with(['calorieTiers'])
            ->whereIn('id', $ids)
            ->get()
            ->keyBy('id');

        $missing = array_values(array_diff($ids, $meals->keys()->all()));

        if ($missing !== []) {
            throw new InvalidArgumentException(
                'Scheduled Ketobiotic meals missing from tiers library: '.implode(', ', $missing),
            );
        }

        return $meals;
    }

    /**
     * @return array{kcal: float, carbs_g: float, sugar_g: float, fat_g: float, protein_g: float}
     */
    private function nutritionForMeal(mixed $meal, int $requestedTab): array
    {
        if (! $meal instanceof Meal) {
            throw new InvalidArgumentException('Scheduled Ketobiotic meal is missing during nutrition preview.');
        }

        if ($requestedTab > 0) {
            $tier = $meal->resolveAuthoredCalorieTier($requestedTab);

            if ($tier instanceof MealCalorieTier) {
                $nutrition = is_array($tier->nutrition) ? $tier->nutrition : [];

                return [
                    'kcal' => (float) ($nutrition['calories'] ?? $tier->total_calories ?? 0),
                    'carbs_g' => (float) ($nutrition['carbs'] ?? $tier->total_carbs ?? 0),
                    'sugar_g' => (float) ($nutrition['sugar'] ?? $meal->total_sugar ?? 0),
                    'fat_g' => (float) ($nutrition['fat'] ?? $tier->total_fat ?? 0),
                    'protein_g' => (float) ($nutrition['protein'] ?? $tier->total_protein ?? 0),
                ];
            }
        }

        $persisted = $meal->persistedNutritionAsCalculatorShape();

        return [
            'kcal' => (float) ($persisted['calories'] ?? 0),
            'carbs_g' => (float) ($persisted['carbs'] ?? 0),
            'sugar_g' => (float) ($persisted['sugar'] ?? 0),
            'fat_g' => (float) ($persisted['fat'] ?? 0),
            'protein_g' => (float) ($persisted['protein'] ?? 0),
        ];
    }

    private function removeExistingPlan(): void
    {
        $existing = MealPlan::query()->where('name', self::PLAN_NAME)->first();

        if ($existing === null) {
            return;
        }

        MealPlanDayMeal::query()->where('meal_plan_id', $existing->id)->delete();
        $existing->delete();
    }
}
