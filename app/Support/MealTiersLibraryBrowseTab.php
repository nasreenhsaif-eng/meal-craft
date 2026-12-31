<?php

namespace App\Support;

use App\Enums\RecipeCategory;
use App\Models\Meal;

/**
 * Browse filters for Meal Library meal types and Meal Tiers Library plan protocols.
 */
final class MealTiersLibraryBrowseTab
{
    public const Chicken = 'chicken';

    public const Liver = 'liver';

    public const Salmon = 'salmon';

    public const Dessert = 'dessert';

    public const ChiaPudding = 'chia_pudding';

    public const SideSalad = 'side_salad';

    public const Beef = 'beef';

    public const Soup = 'soup';

    public const Breakfast = 'breakfast';

    public const MainSalad = 'main_salad';

    public const BaseRecipe = 'base_recipe';

    public const Vegan = 'vegan';

    public const Ketobiotic = 'ketobiotic';

    public const Balanced = 'balanced';

    /** @deprecated Orphan mains without a protein family; not shown as a browse tab. */
    public const Meal = 'meal';

    public const All = 'all';

    /**
     * @return list<array{id: string, label: string}>
     */
    public static function tabs(): array
    {
        return [
            ['id' => self::Ketobiotic, 'label' => 'Ketobiotic'],
            ['id' => self::Breakfast, 'label' => 'Breakfast'],
            ['id' => self::Chicken, 'label' => 'Chicken'],
            ['id' => self::Beef, 'label' => 'Beef'],
            ['id' => self::Salmon, 'label' => 'Fish'],
            ['id' => self::Liver, 'label' => 'Liver'],
            ['id' => self::Vegan, 'label' => 'Vegan'],
            ['id' => self::SideSalad, 'label' => 'Side salad'],
            ['id' => self::ChiaPudding, 'label' => 'Chia pudding'],
            ['id' => self::Dessert, 'label' => 'Dessert'],
            ['id' => self::Soup, 'label' => 'Soup'],
            ['id' => self::MainSalad, 'label' => 'Main salad'],
            ['id' => self::BaseRecipe, 'label' => 'Base recipe'],
        ];
    }

    /**
     * Browse tabs that currently have meals, plus an All tab.
     *
     * @param  iterable<int, Meal|array{browseTab?: string}>  $meals
     * @return list<array{id: string, label: string, count: int}>
     */
    public static function tabsForMeals(iterable $meals): array
    {
        /** @var array<string, int> $counts */
        $counts = [];
        $total = 0;

        foreach ($meals as $meal) {
            $total++;

            $tabId = is_array($meal)
                ? (string) ($meal['browseTab'] ?? '')
                : self::forMeal($meal);

            if ($tabId !== '' && $tabId !== self::Ketobiotic) {
                $counts[$tabId] = ($counts[$tabId] ?? 0) + 1;
            }

            if (self::mealHasKetobioticTag($meal)) {
                $counts[self::Ketobiotic] = ($counts[self::Ketobiotic] ?? 0) + 1;
            }
        }
        $tabs = [
            [
                'id' => self::All,
                'label' => 'All',
                'count' => $total,
            ],
        ];

        foreach (self::tabs() as $tab) {
            $count = $counts[$tab['id']] ?? 0;

            if ($count <= 0) {
                continue;
            }

            $tabs[] = [
                'id' => $tab['id'],
                'label' => $tab['label'],
                'count' => $count,
            ];
        }

        return $tabs;
    }

    /**
     * Plan-protocol browse tabs for Meal Tiers Library only.
     *
     * @return list<array{id: string, label: string}>
     */
    public static function protocolTabs(): array
    {
        return [
            ['id' => self::Balanced, 'label' => 'Balanced'],
            ['id' => self::Ketobiotic, 'label' => 'Ketobiotic'],
        ];
    }

    /**
     * All, Balanced, and Ketobiotic tabs with live meal_plan_tags counts.
     *
     * @param  iterable<int, Meal|array<string, mixed>>  $meals
     * @return list<array{id: string, label: string, count: int}>
     */
    public static function protocolTabsForMeals(iterable $meals): array
    {
        $total = 0;
        $balanced = 0;
        $ketobiotic = 0;

        foreach ($meals as $meal) {
            $total++;

            if (self::mealHasBalancedTag($meal)) {
                $balanced++;
            }

            if (self::mealHasKetobioticTag($meal)) {
                $ketobiotic++;
            }
        }

        $tabs = [
            [
                'id' => self::All,
                'label' => 'All',
                'count' => $total,
            ],
        ];

        foreach (self::protocolTabs() as $tab) {
            $count = $tab['id'] === self::Balanced ? $balanced : $ketobiotic;

            if ($count <= 0) {
                continue;
            }

            $tabs[] = [
                'id' => $tab['id'],
                'label' => $tab['label'],
                'count' => $count,
            ];
        }

        return $tabs;
    }

    public static function forMeal(Meal $meal): string
    {
        $category = $meal->category;

        if ($category === RecipeCategory::Soup) {
            return self::Soup;
        }

        if ($category === RecipeCategory::ChiaPudding || ChiaDessertMeals::isChiaDessert($meal)) {
            return self::ChiaPudding;
        }

        if ($category === RecipeCategory::Dessert) {
            return self::Dessert;
        }

        if ($category === RecipeCategory::SideSalad) {
            return self::SideSalad;
        }

        if ($category === RecipeCategory::Breakfast) {
            return self::Breakfast;
        }

        if ($category === RecipeCategory::BaseRecipe) {
            return self::BaseRecipe;
        }

        if (str_contains(strtolower(trim((string) $meal->name)), 'liver')) {
            return self::Liver;
        }

        $family = self::proteinFamilyFor($meal);

        if ($family === MealTiersProteinFamily::Chicken && self::ingredientMentionsLiver($meal)) {
            return self::Liver;
        }

        $proteinTab = match ($family) {
            MealTiersProteinFamily::Fish => self::Salmon,
            MealTiersProteinFamily::Beef => self::Beef,
            MealTiersProteinFamily::Chicken => self::Chicken,
            default => null,
        };

        if ($proteinTab !== null) {
            return $proteinTab;
        }

        if ($category === RecipeCategory::MainSalad) {
            return self::MainSalad;
        }

        if ($meal->isVegan()) {
            return self::Vegan;
        }

        return self::Meal;
    }

    /**
     * @param  Meal|array<string, mixed>  $meal
     */
    public static function mealHasKetobioticTag(Meal|array $meal): bool
    {
        return self::mealHasPlanTag($meal, 'Ketobiotic');
    }

    /**
     * @param  Meal|array<string, mixed>  $meal
     */
    public static function mealHasBalancedTag(Meal|array $meal): bool
    {
        return self::mealHasPlanTag($meal, 'Balanced');
    }

    /**
     * @param  Meal|array<string, mixed>  $meal
     */
    private static function mealHasPlanTag(Meal|array $meal, string $expected): bool
    {
        $tags = $meal instanceof Meal
            ? $meal->meal_plan_tags
            : ($meal['meal_plan_tags'] ?? $meal['mealPlanTags'] ?? []);

        if (! is_array($tags)) {
            return false;
        }

        foreach ($tags as $tag) {
            if (is_string($tag) && strcasecmp(trim($tag), $expected) === 0) {
                return true;
            }
        }

        return false;
    }

    /**
     * @return MealTiersProteinFamily::Chicken|MealTiersProteinFamily::Fish|MealTiersProteinFamily::Beef|null
     */
    private static function proteinFamilyFor(Meal $meal): ?string
    {
        if ($meal->exists || $meal->relationLoaded('ingredients')) {
            return MealTiersProteinFamily::forMeal($meal);
        }

        return MealTiersProteinFamily::fromMealName((string) $meal->name);
    }

    private static function ingredientMentionsLiver(Meal $meal): bool
    {
        if (! $meal->exists && ! $meal->relationLoaded('ingredients')) {
            return false;
        }

        $meal->loadMissing('ingredients');

        foreach ($meal->ingredients as $ingredient) {
            if (str_contains(strtolower(trim($ingredient->name)), 'liver')) {
                return true;
            }
        }

        return false;
    }
}
