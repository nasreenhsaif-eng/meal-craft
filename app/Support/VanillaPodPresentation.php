<?php

namespace App\Support;

use App\Models\Ingredient;

/**
 * Customer-facing vanilla pod amounts: grams stay authoritative; one pod is 4 g.
 */
final class VanillaPodPresentation
{
    public const GRAMS_PER_POD = 4.0;

    /** @var list<string> */
    private const DISPLAY_NAMES = [
        'vanilla pod',
        'vanilla pods',
        'vanilla bean',
        'vanilla beans',
        'vanilla bean pod',
        'vanilla bean pods',
    ];

    /** @var array<int, string> */
    private const FRACTIONS = [
        1 => '¼',
        2 => '½',
        3 => '¾',
    ];

    public static function isVanillaPodIngredient(Ingredient $ingredient): bool
    {
        return self::isVanillaPodName($ingredient->name);
    }

    public static function isVanillaPodName(?string $name): bool
    {
        $normalized = strtolower(trim((string) $name));
        $normalized = preg_replace('/\s+/', ' ', $normalized) ?? $normalized;

        return in_array($normalized, self::DISPLAY_NAMES, true);
    }

    /**
     * Recipe line such as "¼ vanilla pod (scraped seeds)".
     */
    public static function formatLine(float $grams): ?string
    {
        $quarters = self::quarterPods($grams);

        if ($quarters === 0) {
            return null;
        }

        $count = self::countLabel($quarters);
        $noun = $quarters > 4 ? 'vanilla pods' : 'vanilla pod';

        return $count.' '.$noun.' (scraped seeds)';
    }

    /**
     * Shopping-list amount such as "¼ pod".
     */
    public static function shoppingAmountLabel(float $grams): ?string
    {
        $quarters = self::quarterPods($grams);

        if ($quarters === 0) {
            return null;
        }

        return self::countLabel($quarters).($quarters > 4 ? ' pods' : ' pod');
    }

    private static function quarterPods(float $grams): int
    {
        if ($grams <= 0) {
            return 0;
        }

        return max(1, (int) round($grams / (self::GRAMS_PER_POD / 4)));
    }

    private static function countLabel(int $quarters): string
    {
        $whole = intdiv($quarters, 4);
        $fraction = self::FRACTIONS[$quarters % 4] ?? '';

        return ($whole > 0 ? (string) $whole : '').$fraction;
    }
}
