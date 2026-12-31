<?php

namespace App\Support;

use App\Models\Ingredient;
use App\Models\Meal;
use Illuminate\Support\Collection;

/**
 * Meal detail ingredient sections: plated portions, fats, seasonings, sauces, garnish.
 */
final class MealDetailIngredientPresentation
{
    public const GROUP_MAIN = 'main';

    public const GROUP_FATS = 'fats';

    public const GROUP_SEASONINGS = 'seasonings';

    public const GROUP_SAUCES = 'sauces';

    public const GROUP_GARNISH = 'garnish';

    /**
     * @return list<array{key: string, title: string}>
     */
    public static function sectionDefinitions(): array
    {
        return [
            ['key' => self::GROUP_MAIN, 'title' => __('Main / plated portions')],
            ['key' => self::GROUP_FATS, 'title' => __('Cooking fats & oils')],
            ['key' => self::GROUP_SEASONINGS, 'title' => __('Seasonings / spices')],
            ['key' => self::GROUP_SAUCES, 'title' => __('Sauces & dressings')],
            ['key' => self::GROUP_GARNISH, 'title' => __('Garnish')],
        ];
    }

    /**
     * @param  callable(Ingredient, float): string  $formatLine
     * @param  array<int, float>|null  $gramsByIngredientId
     * @return list<array{title: string, items: list<array{line: string, ingredientId: int, isBaseRecipe: bool, hasDiyBreakdown: bool}>}>
     */
    public static function sectionsForMeal(Meal $meal, callable $formatLine, ?array $gramsByIngredientId = null): array
    {
        $meal->loadMissing('ingredients');

        return self::sectionsFromIngredients($meal->ingredients, $formatLine, $gramsByIngredientId);
    }

    /**
     * @param  iterable<Ingredient>  $ingredients
     * @param  callable(Ingredient, float): string  $formatLine
     * @param  array<int, float>|null  $gramsByIngredientId
     * @return list<array{title: string, items: list<array{line: string, ingredientId: int, isBaseRecipe: bool, hasDiyBreakdown: bool}>}>
     */
    public static function sectionsFromIngredients(
        iterable $ingredients,
        callable $formatLine,
        ?array $gramsByIngredientId = null,
    ): array {
        $items = self::ingredientCollection($ingredients);

        $grouped = [];
        foreach (self::sectionDefinitions() as $definition) {
            $grouped[$definition['key']] = [
                'title' => $definition['title'],
                'items' => [],
            ];
        }

        foreach (self::sortedIngredients($items) as $ingredient) {
            $grams = $gramsByIngredientId !== null
                ? (float) ($gramsByIngredientId[(int) $ingredient->id] ?? ($ingredient->pivot->amount_grams ?? 0))
                : (float) ($ingredient->pivot->amount_grams ?? 0);

            if ($grams <= 0) {
                continue;
            }

            $line = $formatLine($ingredient, $grams);
            $grouped[self::groupKey($ingredient)]['items'][] = self::structuredItem($ingredient, $line);
        }

        return array_values(array_filter(
            $grouped,
            static fn (array $section): bool => $section['items'] !== [],
        ));
    }

    /**
     * @return array{line: string, ingredientId: int, isBaseRecipe: bool, hasDiyBreakdown: bool}
     */
    public static function structuredItem(Ingredient $ingredient, string $line): array
    {
        $isBaseRecipe = $ingredient->isPreparedBaseIngredient();

        return [
            'line' => $line,
            'ingredientId' => (int) $ingredient->id,
            'isBaseRecipe' => $isBaseRecipe,
            'hasDiyBreakdown' => $isBaseRecipe && self::hasDiyBreakdown($ingredient),
        ];
    }

    public static function hasDiyBreakdown(Ingredient $ingredient): bool
    {
        if (! $ingredient->isPreparedBaseIngredient()) {
            return false;
        }

        $hasComponents = false;

        if (array_key_exists('components_count', $ingredient->getAttributes())) {
            $hasComponents = (int) $ingredient->components_count > 0;
        } elseif ($ingredient->relationLoaded('components')) {
            $hasComponents = $ingredient->components->isNotEmpty();
        } elseif ($ingredient->exists) {
            $hasComponents = $ingredient->components()->exists();
        }

        if ($hasComponents) {
            return true;
        }

        return trim((string) ($ingredient->instructions ?? '')) !== '';
    }

    /**
     * @return self::GROUP_MAIN|self::GROUP_FATS|self::GROUP_SEASONINGS|self::GROUP_SAUCES|self::GROUP_GARNISH
     */
    public static function groupKey(Ingredient $ingredient): string
    {
        if (self::isGarnishIngredient($ingredient)) {
            return self::GROUP_GARNISH;
        }

        if (self::isFreshAromaticProduce($ingredient)) {
            return self::GROUP_MAIN;
        }

        $rank = MealIngredientDisplayOrder::groupRank($ingredient);

        return match ($rank) {
            MealIngredientDisplayOrder::GROUP_FATS => self::GROUP_FATS,
            MealIngredientDisplayOrder::GROUP_HERBS_SPICES => self::GROUP_SEASONINGS,
            MealIngredientDisplayOrder::GROUP_SAUCES => self::GROUP_SAUCES,
            default => self::GROUP_MAIN,
        };
    }

    public static function groupRank(Ingredient $ingredient): int
    {
        return match (self::groupKey($ingredient)) {
            self::GROUP_MAIN => 10,
            self::GROUP_FATS => 20,
            self::GROUP_SEASONINGS => 30,
            self::GROUP_SAUCES => 40,
            self::GROUP_GARNISH => 50,
        };
    }

    public static function mainGroupSubRank(Ingredient $ingredient): int
    {
        if (self::groupKey($ingredient) !== self::GROUP_MAIN) {
            return 0;
        }

        if (self::isFreshAromaticProduce($ingredient)) {
            return 2;
        }

        return match (MealIngredientDisplayOrder::groupRank($ingredient)) {
            MealIngredientDisplayOrder::GROUP_PROTEIN => 0,
            MealIngredientDisplayOrder::GROUP_CARBS => 1,
            MealIngredientDisplayOrder::GROUP_VEGETABLES => 2,
            default => 3,
        };
    }

    /**
     * Fresh garlic and ginger are plated produce, not dry seasonings.
     */
    public static function isFreshAromaticProduce(Ingredient $ingredient): bool
    {
        $name = strtolower(trim($ingredient->name));

        if ($name === '' || preg_match('/powder|ground|dried|sauce|dressing|marinade|pesto|chutney|\(base\)/', $name) === 1) {
            return false;
        }

        return in_array($name, ['garlic', 'garlic (raw)', 'ginger', 'ginger (raw)'], true);
    }

    public static function isGarnishIngredient(Ingredient $ingredient): bool
    {
        $name = strtolower(trim($ingredient->name));

        if ($name === '') {
            return false;
        }

        if (str_contains($name, 'garnish') || str_contains($name, 'pomegranate seed') || str_contains($name, 'sesame seed')) {
            return true;
        }

        foreach (['dressing', 'sauce', 'pesto', 'chutney', 'marinade', '(base)', 'powder', 'ground', 'dried', 'seed'] as $exclude) {
            if (str_contains($name, $exclude)) {
                return false;
            }
        }

        if (KitchenPortionRounding::isSoftFreshHerb($ingredient)) {
            return true;
        }

        foreach (['spring onion', 'scallion'] as $needle) {
            if (str_contains($name, $needle)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param  iterable<Ingredient>  $ingredients
     * @return list<Ingredient>
     */
    public static function sortedIngredients(iterable $ingredients): array
    {
        $items = is_array($ingredients) ? $ingredients : iterator_to_array($ingredients);

        usort($items, static function (Ingredient $left, Ingredient $right): int {
            $rank = self::groupRank($left) <=> self::groupRank($right);

            if ($rank !== 0) {
                return $rank;
            }

            $sub = self::mainGroupSubRank($left) <=> self::mainGroupSubRank($right);

            if ($sub !== 0) {
                return $sub;
            }

            return strcasecmp($left->name, $right->name);
        });

        return array_values($items);
    }

    /**
     * @param  iterable<Ingredient>  $ingredients
     * @return Collection<int, Ingredient>
     */
    private static function ingredientCollection(iterable $ingredients): Collection
    {
        return $ingredients instanceof Collection
            ? $ingredients
            : collect(is_array($ingredients) ? $ingredients : iterator_to_array($ingredients));
    }
}
