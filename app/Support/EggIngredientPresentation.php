<?php

namespace App\Support;

use App\Models\Ingredient;

/**
 * Customer-facing egg amounts: grams stay authoritative; count uses one large egg = 50g.
 */
final class EggIngredientPresentation
{
    public const LARGE_EGG_GRAMS = 50.0;

    private const COUNT_TOLERANCE = 0.01;

    /** @var list<string> */
    private const WHOLE_EGG_DISPLAY_NAMES = [
        'egg',
        'eggs',
        'whole egg',
        'whole eggs',
        'large egg',
        'large eggs',
        'eggs (large)',
        'boiled egg',
        'boiled eggs',
        'poached egg',
        'poached eggs',
        'fried egg',
        'fried eggs',
    ];

    /** @var list<string> */
    private const WHOLE_EGG_DISPLAY_EXCLUSIONS = [
        'eggplant',
        'egg white',
        'egg yolk',
        'egg noodle',
        'veggie',
    ];

    public static function isEggIngredient(Ingredient $ingredient): bool
    {
        return self::isWholeEggDisplayName($ingredient->name);
    }

    public static function isWholeEggIngredient(Ingredient $ingredient): bool
    {
        $name = trim($ingredient->name);

        return $name === 'Egg' || $name === 'Eggs (Large)';
    }

    public static function isEggWhiteIngredient(Ingredient $ingredient): bool
    {
        $name = trim($ingredient->name);

        return $name === 'Egg White' || $name === 'Egg Whites';
    }

    public static function isEggFamilyIngredient(Ingredient $ingredient): bool
    {
        return self::isWholeEggIngredient($ingredient) || self::isEggWhiteIngredient($ingredient);
    }

    public static function isWholeEggDisplayName(?string $name): bool
    {
        $normalized = self::normalizeIngredientName($name);

        if ($normalized === '') {
            return false;
        }

        foreach (self::WHOLE_EGG_DISPLAY_EXCLUSIONS as $exclusion) {
            if (str_contains($normalized, $exclusion)) {
                return false;
            }
        }

        return in_array($normalized, self::WHOLE_EGG_DISPLAY_NAMES, true);
    }

    public static function formatLine(float $grams, string $formattedGrams, ?string $ingredientName = null): string
    {
        $countLabel = self::wholeEggCountLabel($grams);

        if ($countLabel !== null) {
            return $countLabel;
        }

        $name = trim((string) $ingredientName);

        if ($name === '') {
            $name = __('Egg');
        }

        if ($grams <= 0) {
            return $name;
        }

        return sprintf('%sg %s', $formattedGrams, $name);
    }

    /**
     * Quantity label for shopping lists: "2 eggs" or the existing gram amount.
     */
    public static function formatShoppingAmount(string $name, float $grams, string $gramsLabel): string
    {
        if (self::isWholeEggDisplayName($name)) {
            $countLabel = self::wholeEggCountLabel($grams);

            if ($countLabel !== null) {
                return $countLabel;
            }
        }

        if (VanillaPodPresentation::isVanillaPodName($name)) {
            return VanillaPodPresentation::shoppingAmountLabel($grams) ?? $gramsLabel;
        }

        return $gramsLabel;
    }

    public static function wholeEggCountLabel(float $grams): ?string
    {
        if ($grams <= 0) {
            return null;
        }

        $count = $grams / self::LARGE_EGG_GRAMS;
        $rounded = (int) round($count);

        if ($rounded < 1 || abs($count - $rounded) >= self::COUNT_TOLERANCE) {
            return null;
        }

        return $rounded === 1
            ? __('1 egg')
            : __(':count eggs', ['count' => $rounded]);
    }

    private static function normalizeIngredientName(?string $name): string
    {
        $normalized = strtolower(trim((string) $name));
        $normalized = preg_replace('/\s+/', ' ', $normalized) ?? $normalized;

        return $normalized;
    }
}
