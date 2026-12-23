<?php

namespace App\Services\Nutrition;

use App\Models\CustomerProfile;
use App\Models\Meal;

/**
 * Closes day-level macro gaps on mains after fixed picks and tier-fixed breakfast are set.
 *
 * Order: surplus trim (protein/starch) → protein boost → surplus trim again → carb fill.
 */
class DayMacroReconciliation
{
    /**
     * @param  array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }  $dayMenu
     * @param  list<Meal>  $mainMeals
     * @param  array<string, mixed>  $options
     * @return array{
     *     dayMenu: array{
     *         breakfasts: list<array<string, mixed>>,
     *         meals: list<array<string, mixed>>,
     *         sideSalads: list<array<string, mixed>>,
     *         desserts: list<array<string, mixed>>,
     *         soup: list<array<string, mixed>>
     *     },
     *     warnings: list<string>
     * }
     */
    public static function reconcile(
        CustomerProfile $profile,
        array $dayMenu,
        array $mainMeals,
        array $options = [],
    ): array {
        $craftKey = (string) ($options['craft_key'] ?? '');

        if (! in_array($craftKey, [CraftCaloriePlanner::CRAFT_FULL, CraftCaloriePlanner::CRAFT_DAY], true)) {
            return ['dayMenu' => $dayMenu, 'warnings' => []];
        }

        // Library plates keep authored craft-map grams and skip post-hoc gram reconciliation.
        if (self::dayMenuUsesLibraryTierPlates($dayMenu)) {
            return ['dayMenu' => $dayMenu, 'warnings' => []];
        }

        $plan = UserPlanCalculator::calculateUserPlan($profile, $options);
        $plan = CraftCaloriePlanner::applyCraftToPlan($plan, $craftKey);
        $plan = AdaptedMenuBuilder::planWithBreakfastFloorRebalanceForProfile($profile, $plan, $options);

        $targets = is_array($plan['daily_macros'] ?? null) ? $plan['daily_macros'] : [];
        $tolerance = UserPlanCalculator::dayMacroTolerance();
        $warnings = [];
        $targetProtein = (float) ($targets['protein_g'] ?? 0);

        // Free calorie headroom first (starch/protein only) before protein boost.
        $dayMenu = self::reconcileCarbCalorieSurplus($dayMenu, $mainMeals, $plan, $targets, $tolerance, $options);

        $dayMenuForTotals = self::dayMenuForMacroTotals($dayMenu, $options);
        $actual = self::sumDayMacros($dayMenuForTotals);
        $proteinDeficit = round($targetProtein - $actual['protein_g'], 2);

        if ($proteinDeficit > $tolerance['protein_g']) {
            [$primaryAdaptedMains, $reconcilableMeals] = self::reconcilableMains($dayMenu['meals'], $mainMeals);

            if ($primaryAdaptedMains !== []) {
                $balancedPrimary = AdaptedMenuBuilder::balanceMainMealProteinForDayDeficit(
                    $primaryAdaptedMains,
                    $plan,
                    $reconcilableMeals,
                    $proteinDeficit,
                    self::fixedPortionCalories($dayMenuForTotals),
                    self::scalableNonMainCalories($dayMenuForTotals),
                );

                $dayMenu['meals'] = self::mergeAdaptedMainsById($dayMenu['meals'], $balancedPrimary);
            }

            $afterProtein = self::sumDayMacros(self::dayMenuForMacroTotals($dayMenu, $options));
            $remainingDeficit = round($targetProtein - $afterProtein['protein_g'], 2);

            if ($remainingDeficit > $tolerance['protein_g']) {
                $warnings[] = sprintf(
                    'Day protein is %.0fg below target (%.0fg selected vs %.0fg target).',
                    $remainingDeficit,
                    $afterProtein['protein_g'],
                    $targetProtein,
                );
            }
        }

        // Close leftover calorie / protein surplus after protein work, then refill carbs if short.
        $dayMenu = self::reconcileCarbCalorieSurplus($dayMenu, $mainMeals, $plan, $targets, $tolerance, $options);
        $dayMenu = self::reconcileProteinSurplus($dayMenu, $mainMeals, $plan, $targets, $tolerance, $options);
        $dayMenu = self::reconcileCarbCalorieDeficit($dayMenu, $mainMeals, $plan, $targets, $tolerance, $options);
        $dayMenu = self::reconcileCarbCalorieSurplus($dayMenu, $mainMeals, $plan, $targets, $tolerance, $options);

        $dayTargetCalories = (float) ($plan['craft_day_calories'] ?? $plan['plan_tier'] ?? 0);
        $dayCalorieTolerance = UserPlanCalculator::dayCalorieTolerance();
        $afterReconcile = self::sumDayMacros(self::dayMenuForMacroTotals($dayMenu, $options));
        $calorieSurplus = round($afterReconcile['calories'] - $dayTargetCalories, 2);

        if ($calorieSurplus > $dayCalorieTolerance) {
            $warnings[] = sprintf(
                'Day calories are %.0f kcal above target (%.0f selected vs %.0f target).',
                $calorieSurplus,
                $afterReconcile['calories'],
                $dayTargetCalories,
            );
        }

        return ['dayMenu' => $dayMenu, 'warnings' => $warnings];
    }

    /**
     * @param  array{
     *     breakfasts?: list<array<string, mixed>>,
     *     meals?: list<array<string, mixed>>,
     * }  $dayMenu
     */
    private static function dayMenuUsesLibraryTierPlates(array $dayMenu): bool
    {
        $mains = $dayMenu['meals'] ?? [];

        if ($mains === []) {
            return false;
        }

        $sawLibraryPlate = false;

        foreach ($mains as $meal) {
            if (! is_array($meal)) {
                return false;
            }

            if (($meal['library_calorie_tier'] ?? null) !== null) {
                $sawLibraryPlate = true;

                continue;
            }

            // One-size salads or chia puddings can sit in the main carousel without a tab.
            // They must not force live scaling of authored library plates on the same day.
            if (self::isOneSizeCarouselCard($meal)) {
                continue;
            }

            return false;
        }

        return $sawLibraryPlate;
    }

    /**
     * @param  array<string, mixed>  $meal
     */
    private static function isOneSizeCarouselCard(array $meal): bool
    {
        return ($meal['portion_behavior'] ?? '') === 'fixed_portion'
            && ($meal['is_scaled'] ?? false) === false;
    }

    /**
     * @param  array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }  $dayMenu
     * @param  list<Meal>  $mainMeals
     * @param  array<string, mixed>  $plan
     * @param  array<string, float>  $targets
     * @param  array<string, float>  $tolerance
     * @param  array<string, mixed>  $options
     * @return array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }
     */
    /**
     * Trim main protein when day protein sits above target + tolerance (independent of calorie surplus).
     *
     * @param  array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }  $dayMenu
     * @param  list<Meal>  $mainMeals
     * @param  array<string, mixed>  $plan
     * @param  array<string, float>  $targets
     * @param  array<string, float>  $tolerance
     * @return array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }
     */
    private static function reconcileProteinSurplus(
        array $dayMenu,
        array $mainMeals,
        array $plan,
        array $targets,
        array $tolerance,
        array $options,
    ): array {
        if ($mainMeals === []) {
            return $dayMenu;
        }

        $actual = self::sumDayMacros(self::dayMenuForMacroTotals($dayMenu, $options));
        $targetProtein = (float) ($targets['protein_g'] ?? 0);
        $proteinSurplus = round($actual['protein_g'] - $targetProtein, 2);

        if ($proteinSurplus <= $tolerance['protein_g']) {
            return $dayMenu;
        }

        [$primaryAdaptedMains, $reconcilableMeals] = self::reconcilableMains($dayMenu['meals'], $mainMeals);

        if ($primaryAdaptedMains === []) {
            return $dayMenu;
        }

        $trimmedPrimary = AdaptedMenuBuilder::trimMainMealsForProteinSurplus(
            $primaryAdaptedMains,
            $plan,
            $reconcilableMeals,
            $proteinSurplus,
        );

        $dayMenu['meals'] = self::mergeAdaptedMainsById($dayMenu['meals'], $trimmedPrimary);

        return $dayMenu;
    }

    private static function reconcileCarbCalorieDeficit(
        array $dayMenu,
        array $mainMeals,
        array $plan,
        array $targets,
        array $tolerance,
        array $options,
    ): array {
        if ($mainMeals === []) {
            return $dayMenu;
        }

        $dayMenuForTotals = self::dayMenuForMacroTotals($dayMenu, $options);
        $actual = self::sumDayMacros($dayMenuForTotals);
        $dayTargetCalories = (float) ($plan['craft_day_calories'] ?? $plan['plan_tier'] ?? 0);
        $dayCalorieTolerance = UserPlanCalculator::dayCalorieTolerance();
        $targetProtein = (float) ($targets['protein_g'] ?? 0);
        $targetCarbs = (float) ($targets['carbs_g'] ?? 0);
        $calorieDeficit = round($dayTargetCalories - $actual['calories'], 2);
        $carbDeficit = round($targetCarbs - $actual['carbs_g'], 2);
        $proteinDeficit = round($targetProtein - $actual['protein_g'], 2);

        // Fat may sit outside tolerance when cooking oil is frozen — still refill starch for calories.
        // When carb macros are already met but calories remain short, push starch from the calorie gap.
        if (
            $calorieDeficit <= $dayCalorieTolerance
            || $proteinDeficit > $tolerance['protein_g']
        ) {
            return $dayMenu;
        }

        $carbFillGrams = max($carbDeficit, $calorieDeficit / 4);

        if ($carbFillGrams <= $tolerance['carbs_g'] && $calorieDeficit <= $dayCalorieTolerance) {
            return $dayMenu;
        }

        if ($carbFillGrams <= 0.25) {
            return $dayMenu;
        }

        [$primaryAdaptedMains, $reconcilableMeals] = self::reconcilableMains($dayMenu['meals'], $mainMeals);

        if ($primaryAdaptedMains === []) {
            return $dayMenu;
        }

        $balancedPrimary = AdaptedMenuBuilder::balanceMainMealCarbsForDayDeficit(
            $primaryAdaptedMains,
            $plan,
            $reconcilableMeals,
            $carbFillGrams,
            $calorieDeficit,
        );

        $dayMenu['meals'] = self::mergeAdaptedMainsById($dayMenu['meals'], $balancedPrimary);

        return $dayMenu;
    }

    /**
     * @param  array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }  $dayMenu
     * @param  list<Meal>  $mainMeals
     * @param  array<string, mixed>  $plan
     * @param  array<string, float>  $targets
     * @param  array<string, float>  $tolerance
     * @param  array<string, mixed>  $options
     * @return array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }
     */
    private static function reconcileCarbCalorieSurplus(
        array $dayMenu,
        array $mainMeals,
        array $plan,
        array $targets,
        array $tolerance,
        array $options,
    ): array {
        if ($mainMeals === []) {
            return $dayMenu;
        }

        $dayMenuForTotals = self::dayMenuForMacroTotals($dayMenu, $options);
        $actual = self::sumDayMacros($dayMenuForTotals);
        $dayTargetCalories = (float) ($plan['craft_day_calories'] ?? $plan['plan_tier'] ?? 0);
        $dayCalorieTolerance = UserPlanCalculator::dayCalorieTolerance();
        $targetProtein = (float) ($targets['protein_g'] ?? 0);
        $targetCarbs = (float) ($targets['carbs_g'] ?? 0);
        $calorieSurplus = round($actual['calories'] - $dayTargetCalories, 2);
        $carbSurplus = round($actual['carbs_g'] - $targetCarbs, 2);

        if ($calorieSurplus <= $dayCalorieTolerance) {
            return $dayMenu;
        }

        [$primaryAdaptedMains, $reconcilableMeals] = self::reconcilableMains($dayMenu['meals'], $mainMeals);

        if ($primaryAdaptedMains === []) {
            return $dayMenu;
        }

        // Prefer starch for calorie close. Protein may also trim while staying at/above
        // the day protein floor (target − tol) so mains can absorb fixed overshoot.
        $proteinDayFloor = $targetProtein - $tolerance['protein_g'];
        $trimProteinSurplus = max(0.0, round($actual['protein_g'] - $proteinDayFloor, 2));

        $trimmedPrimary = AdaptedMenuBuilder::trimMainMealsForDaySurplus(
            $primaryAdaptedMains,
            $plan,
            $reconcilableMeals,
            max(0.0, $carbSurplus),
            max(0.0, $trimProteinSurplus),
            $calorieSurplus,
        );

        $dayMenu['meals'] = self::mergeAdaptedMainsById($dayMenu['meals'], $trimmedPrimary);

        return $dayMenu;
    }

    /**
     * @param  array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }  $dayMenu
     * @return array{calories: float, protein_g: float, carbs_g: float, fat_g: float}
     */
    public static function sumDayMacros(array $dayMenu): array
    {
        $totals = ['calories' => 0.0, 'protein_g' => 0.0, 'carbs_g' => 0.0, 'fat_g' => 0.0];

        foreach (['breakfasts', 'meals', 'sideSalads', 'desserts', 'soup'] as $bucket) {
            foreach ($dayMenu[$bucket] ?? [] as $meal) {
                if (! is_array($meal)) {
                    continue;
                }

                $macros = is_array($meal['macros'] ?? null) ? $meal['macros'] : [];
                $adapted = is_array($meal['adapted_nutrition'] ?? null) ? $meal['adapted_nutrition'] : [];
                $totals['calories'] += (float) ($meal['calories'] ?? $adapted['calories'] ?? 0);
                $totals['protein_g'] += (float) ($macros['protein_g'] ?? $adapted['protein'] ?? 0);
                $totals['carbs_g'] += (float) ($macros['carbs_g'] ?? $adapted['carbs'] ?? 0);
                $totals['fat_g'] += (float) ($macros['fat_g'] ?? $adapted['fat'] ?? 0);
            }
        }

        return [
            'calories' => round($totals['calories'], 2),
            'protein_g' => round($totals['protein_g'], 2),
            'carbs_g' => round($totals['carbs_g'], 2),
            'fat_g' => round($totals['fat_g'], 2),
        ];
    }

    /**
     * @param  array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }  $dayMenu
     */
    private static function fixedPortionCalories(array $dayMenu): float
    {
        $total = 0.0;

        foreach (['sideSalads', 'desserts', 'soup'] as $bucket) {
            foreach ($dayMenu[$bucket] ?? [] as $meal) {
                if (! is_array($meal)) {
                    continue;
                }

                $adapted = is_array($meal['adapted_nutrition'] ?? null) ? $meal['adapted_nutrition'] : [];
                $total += (float) ($meal['calories'] ?? $adapted['calories'] ?? 0);
            }
        }

        return round($total, 2);
    }

    /**
     * @param  array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }  $dayMenu
     * @return array{calories: float, protein_g: float, carbs_g: float, fat_g: float}
     */
    private static function scalableNonMainCalories(array $dayMenu): array
    {
        $totals = ['calories' => 0.0, 'protein_g' => 0.0, 'carbs_g' => 0.0, 'fat_g' => 0.0];

        foreach ($dayMenu['breakfasts'] ?? [] as $meal) {
            if (! is_array($meal)) {
                continue;
            }

            $macros = is_array($meal['macros'] ?? null) ? $meal['macros'] : [];
            $adapted = is_array($meal['adapted_nutrition'] ?? null) ? $meal['adapted_nutrition'] : [];
            $totals['calories'] += (float) ($meal['calories'] ?? $adapted['calories'] ?? 0);
            $totals['protein_g'] += (float) ($macros['protein_g'] ?? $adapted['protein'] ?? 0);
            $totals['carbs_g'] += (float) ($macros['carbs_g'] ?? $adapted['carbs'] ?? 0);
            $totals['fat_g'] += (float) ($macros['fat_g'] ?? $adapted['fat'] ?? 0);
        }

        return [
            'calories' => round($totals['calories'], 2),
            'protein_g' => round($totals['protein_g'], 2),
            'carbs_g' => round($totals['carbs_g'], 2),
            'fat_g' => round($totals['fat_g'], 2),
        ];
    }

    /**
     * @param  array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }  $dayMenu
     * @param  array<string, mixed>  $options
     * @return array{
     *     breakfasts: list<array<string, mixed>>,
     *     meals: list<array<string, mixed>>,
     *     sideSalads: list<array<string, mixed>>,
     *     desserts: list<array<string, mixed>>,
     *     soup: list<array<string, mixed>>
     * }
     */
    private static function dayMenuForMacroTotals(array $dayMenu, array $options): array
    {
        /** @var array<string, string> $bucketOptionKeys */
        $bucketOptionKeys = [
            'breakfasts' => 'selected_breakfast_meal_ids',
            'meals' => 'selected_main_meal_ids',
            'sideSalads' => 'selected_side_salad_meal_ids',
            'desserts' => 'selected_dessert_meal_ids',
            'soup' => 'selected_soup_meal_ids',
        ];

        $filtered = $dayMenu;
        /** @var list<string>|null $selectedFixedSlots */
        $selectedFixedSlots = is_array($options['selected_fixed_slots'] ?? null)
            ? $options['selected_fixed_slots']
            : null;

        foreach ($bucketOptionKeys as $bucket => $optionKey) {
            $fixedSlot = match ($bucket) {
                'sideSalads' => 'side_salad',
                'desserts' => 'dessert',
                'soup' => 'soup',
                default => null,
            };

            if ($fixedSlot !== null && $selectedFixedSlots !== null && ! in_array($fixedSlot, $selectedFixedSlots, true)) {
                $filtered[$bucket] = [];

                continue;
            }

            $selectedIds = self::normalizeSelectedMealIds($options[$optionKey] ?? null);

            if ($selectedIds === []) {
                continue;
            }

            $filtered[$bucket] = array_values(array_filter(
                $dayMenu[$bucket] ?? [],
                static function (mixed $meal) use ($selectedIds): bool {
                    if (! is_array($meal)) {
                        return false;
                    }

                    return in_array((int) ($meal['id'] ?? 0), $selectedIds, true);
                },
            ));
        }

        return $filtered;
    }

    /**
     * @return list<int>
     */
    private static function normalizeSelectedMealIds(mixed $raw): array
    {
        if (! is_array($raw) || $raw === []) {
            return [];
        }

        $ids = [];

        foreach ($raw as $id) {
            $normalized = (int) $id;

            if ($normalized > 0) {
                $ids[] = $normalized;
            }
        }

        return array_values(array_unique($ids));
    }

    /**
     * @param  list<array<string, mixed>>  $adaptedMains
     * @param  list<Meal>  $meals
     * @return list<array<string, mixed>>
     */
    private static function adaptedMainsForMeals(array $adaptedMains, array $meals): array
    {
        $mealIds = array_map(static fn (Meal $meal): int => (int) $meal->id, $meals);
        $out = [];

        foreach ($adaptedMains as $adapted) {
            $id = (int) ($adapted['id'] ?? 0);

            if (in_array($id, $mealIds, true)) {
                $out[] = $adapted;
            }
        }

        return $out;
    }

    /**
     * Authored library plates keep their tab grams and are never live-scaled here.
     *
     * @param  list<array<string, mixed>>  $adaptedMains
     * @param  list<Meal>  $meals
     * @return array{0: list<array<string, mixed>>, 1: list<Meal>}
     */
    private static function reconcilableMains(array $adaptedMains, array $meals): array
    {
        $adapted = [];

        foreach (self::adaptedMainsForMeals($adaptedMains, $meals) as $row) {
            if (($row['library_calorie_tier'] ?? null) !== null) {
                continue;
            }

            $adapted[] = $row;
        }

        $mealsById = [];

        foreach ($meals as $meal) {
            $mealsById[(int) $meal->id] = $meal;
        }

        $alignedAdapted = [];
        $alignedMeals = [];

        foreach ($adapted as $row) {
            $id = (int) ($row['id'] ?? 0);

            if ($id <= 0 || ! isset($mealsById[$id])) {
                continue;
            }

            $alignedAdapted[] = $row;
            $alignedMeals[] = $mealsById[$id];
        }

        return [$alignedAdapted, $alignedMeals];
    }

    /**
     * @param  list<array<string, mixed>>  $adaptedMains
     * @param  list<array<string, mixed>>  $balancedMains
     * @return list<array<string, mixed>>
     */
    private static function mergeAdaptedMainsById(array $adaptedMains, array $balancedMains): array
    {
        /** @var array<int, array<string, mixed>> $balancedById */
        $balancedById = [];

        foreach ($balancedMains as $balanced) {
            $id = (int) ($balanced['id'] ?? 0);

            if ($id > 0) {
                $balancedById[$id] = $balanced;
            }
        }

        return array_map(static function (array $adapted) use ($balancedById): array {
            $id = (int) ($adapted['id'] ?? 0);
            $balanced = $id > 0 ? ($balancedById[$id] ?? null) : null;

            if (! is_array($balanced)) {
                return $adapted;
            }

            // Rebalance replaces nutrition/portions but must keep carousel slot metadata
            // used for ND recommended defaults (e.g. mains 1+5).
            foreach (['plan_slot_index', 'is_recommended'] as $metaKey) {
                if (array_key_exists($metaKey, $adapted) && ! array_key_exists($metaKey, $balanced)) {
                    $balanced[$metaKey] = $adapted[$metaKey];
                }
            }

            return $balanced;
        }, $adaptedMains);
    }
}
