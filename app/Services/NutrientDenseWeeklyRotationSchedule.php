<?php

namespace App\Services;

use App\Enums\MealPlanSlotType;
use InvalidArgumentException;

/**
 * Seven-day Nutrient Density weekly plan: micro-first rotation with daily fish, fermented anchors, and whole-egg breakfasts.
 *
 * Main 1 — beef. Main 2 — chicken meal. Main 3 — chicken salad.
 * Main 4 — fish. Main 5 — liver. Main 6 — vegan.
 * Every scheduled main is a live Balanced-tagged tiers meal.
 */
final class NutrientDenseWeeklyRotationSchedule
{
    public const PROTOCOL_SLUG = 'nutrient_dense';

    /** @var list<string> Mains with egg garnish or binder — max one per day, ≤3 days/week in rotation. */
    public const EGG_MAIN_NAMES = [
        'Beef Bibimbap',
        'Beef & Liver Kefta w Herb Salad & Tahini',
        'Spiced Beef & Liver Meatballs w Roasted Tomato Quinoa',
    ];

    /** @var list<string> */
    public const ROTATING_SOUPS = [
        'Miso Mushroom Soup',
        'Red Lentil Turmeric Soup',
        'Miso Carrot Ginger Soup',
        'Butternut Squash Soup',
        'Miso Mushroom Soup',
        'Lentil Carrot Soup',
        'Miso Carrot Ginger Soup',
    ];

    /** @var array<string, array<int, string>> */
    public const FIXED_SLOT_MEALS = [
        MealPlanSlotType::Salad->value => [
            2 => 'Classic Garden Salad',
        ],
        MealPlanSlotType::Dessert->value => [
            2 => 'Fruit Salad Bowl',
        ],
        MealPlanSlotType::Soup->value => [
            2 => NutrientDenseMealLibraryConfigurator::BONE_BROTH_MEAL_NAME,
        ],
    ];

    /** @var list<string> Daily rotating baked desserts (slot 1) — one unique meal per weekday. */
    public const NUTRIENT_DENSE_DESSERTS = [
        'Chocolate Orange Brownie',
        BalancedCanonicalMealRecipeRefiner::CARROT_DESSERT_NAME,
        BalancedRotationMealRecipeRefiner::SALTED_TAHINI_CARAMEL_CHOCOLATE_BAR_NAME,
        'Saffron Pumpkin Muffin',
        'Chocolate PB Banana Muffin',
        'Apple Pie Balls',
        'Banana Blueberry Balls',
    ];

    /** @var list<string> Greek yogurt chia breakfasts — breakfast slot 2 (one per weekday). */
    public const CHIA_DESSERTS = [
        'Blueberry Walnut Greek Yogurt Chia Pudding',
        'Mango Pumpkin Seed Greek Yogurt Chia Pudding',
        'Spiced Crunch Greek Yogurt Chia Pudding',
        'Strawberry Almond Greek Yogurt Chia Pudding',
        'Peach Pecan Greek Yogurt Chia Pudding',
        'Raspberry Cacao Greek Yogurt Chia Pudding',
        'Cacao & Almond Greek Yogurt Chia',
    ];

    /** @var list<string> Baked desserts — psyllium husk fiber enrichment allowed. */
    public const BAKED_DESSERTS = [
        'Chocolate Orange Brownie',
        BalancedCanonicalMealRecipeRefiner::CARROT_DESSERT_NAME,
        BalancedRotationMealRecipeRefiner::SALTED_TAHINI_CARAMEL_CHOCOLATE_BAR_NAME,
        'Saffron Pumpkin Muffin',
        'Chocolate PB Banana Muffin',
        'Apple Pie Balls',
        'Banana Blueberry Balls',
    ];

    /** @var list<string> Whole-egg breakfasts — min 2 eggs per serving. */
    public const EGG_BREAKFASTS = [
        'Mediterranean Omelet',
        'Deconstructed Shakshuka Skillet',
        'Hummus Egg Stack',
        NutrientDenseFermentedRecipeRefiner::KEFIR_TURKISH_EGGS_NAME,
        'Sweet Potato Egg Hash',
        'Butternut Squash Frittata',
        'Smashed Beans & Eggs',
    ];

    /** @var list<string> Balanced chicken meals — main slot 2, one unique per weekday. */
    public const CHICKEN_PLATE_MAINS = [
        BalancedCanonicalMealRecipeRefiner::ROSEMARY_GARLIC_CHICKEN_PLATE_NAME,
        'Tamarind Honey & Sesame Chicken w Garlicky Green Beans',
        'Harissa Chicken Balls w Quinoa Cucumber Herb Salad & Eggplant Dip',
        'Rosemary Garlic Chicken w Pomegranate Glaze, Beetroot & Rocca',
        'Pepper Chicken in Creamy Cajun Sauce w Roasted Potato',
        'Grilled Chicken Chimichurri',
        'Thai Red Curry Chicken w Roasted Pumpkin',
    ];

    /** @var list<string> Balanced chicken salad meals — main slot 3, one unique per weekday. */
    public const CHICKEN_SALAD_MAINS = [
        'Grilled Chicken Tikka Salad w Quinoa & Cilantro Lime Dressing',
        'Blackened Chicken, Grilled Peppers & Onion Salad w Quinoa, Kale & Mustard Dressing',
        'Rosemary Chicken Rocca Salad',
        'Turmeric Chicken Kale Salad',
        'Chicken Thai Mango Salad',
        'Tandoori Chicken Salad',
        'Tandoori Coconut Mint Salad',
    ];

    /** @var list<string> Balanced fish — main slot 4, one unique per weekday. */
    public const FISH_MAINS = [
        BalancedCanonicalMealRecipeRefiner::BAKED_SALMON_NAME,
        'Leek & Salmon in Capers, Lemon & Dill Sauce w Roasted Potato',
        'Garlic Lemon Salmon, Dill Tarragon Rice & Spicy Green Chilli Sauce',
        'Citrus Herb Salmon with Asparagus & Sweet Potato',
        'Salmon Cashew Cream & Roasted Mixed Vegetables',
        'Pan Seared Hamour',
        'Grilled Salmon Mango Salsa',
    ];

    /** @var list<string> Balanced liver mains — slot 5, one unique per weekday. */
    public const LIVER_MAINS = [
        'Seared Beef Liver w Caramelized Onion, Spinach & Chimichurri',
        'Beef & Liver Kefta w Herb Salad & Tahini',
        'Spiced Beef & Liver Meatballs w Roasted Tomato Quinoa',
        NutrientDenseLiverMealRecipeRefiner::BEEF_LIVER_STUFFED_ZUCCHINI_NAME,
        'Seared Beef Liver w Roasted Beetroot, Chard & Chimichurri',
        NutrientDenseLiverMealRecipeRefiner::SAUTEED_CHICKEN_LIVER_NAME,
        NutrientDenseLiverMealRecipeRefiner::PERI_PERI_CHICKEN_LIVER_NAME,
    ];

    /** @var list<string> Balanced beef pool used by the weekly rotation. */
    public const BEEF_MAIN_POOL = [
        'Eggplant & Ground Beef Stew w Quinoa Bread',
        'Grilled Beef Steak Ratatouille',
        'Beef Bibimbap',
        'Chili Beef Stuffed Peppers',
        'Italian Meatballs in Marinara w Buckwheat Spaghetti',
    ];

    /** @var list<string> Plain beef mains — main slot 1. Five-meal pool, no back-to-back repeats. */
    public const BEEF_MAINS = [
        'Eggplant & Ground Beef Stew w Quinoa Bread',
        'Grilled Beef Steak Ratatouille',
        'Beef Bibimbap',
        'Chili Beef Stuffed Peppers',
        'Italian Meatballs in Marinara w Buckwheat Spaghetti',
        'Eggplant & Ground Beef Stew w Quinoa Bread',
        'Grilled Beef Steak Ratatouille',
    ];

    /** @var list<string> Micro-dense side salads — tahini + purslane/rocco + pepper. */
    public const MICRO_DENSE_SIDE_SALADS = [
        'Kimchi Purslane Side Salad',
        'Tahini Purslane Pepper Salad',
        'Sauerkraut & Rocca Salad',
        'Coconut Grapefruit Salad',
        'Citrus Beet Arugula Salad',
        'Marinated Pineapple, Peppers, Red Onion & Cilantro Side Salad',
        'Roasted Eggplant Rocca Salad',
    ];

    /** @var list<string> Balanced vegan pool used by the weekly rotation. */
    public const VEGAN_MAIN_POOL = [
        BalancedCanonicalMealRecipeRefiner::VEGAN_BUTTERNUT_PEANUT_STEW_NAME,
        'Vegan Smoky Cauliflower & Lentil Stew w Quinoa Bread & Tahini',
        'Vegan Sri Lankan Red Lentil Dal w Quinoa Bread',
        'Vegan Harissa Roasted Cauliflower & Chickpea Salad w Tahini Dressing',
        'Baked Eggplant Lentils Hummus',
    ];

    /** @var list<string> Vegan mains — slot 6. Five-meal pool, no back-to-back repeats. */
    public const VEGAN_MAINS = [
        BalancedCanonicalMealRecipeRefiner::VEGAN_BUTTERNUT_PEANUT_STEW_NAME,
        'Vegan Smoky Cauliflower & Lentil Stew w Quinoa Bread & Tahini',
        'Vegan Sri Lankan Red Lentil Dal w Quinoa Bread',
        'Vegan Harissa Roasted Cauliflower & Chickpea Salad w Tahini Dressing',
        'Baked Eggplant Lentils Hummus',
        BalancedCanonicalMealRecipeRefiner::VEGAN_BUTTERNUT_PEANUT_STEW_NAME,
        'Vegan Smoky Cauliflower & Lentil Stew w Quinoa Bread & Tahini',
    ];

    /**
     * Fermented anchor component per weekday (for audit / documentation).
     *
     * @var array<int, string>
     */
    public const FERMENTED_ANCHOR_BY_DAY = [
        1 => 'fermented_chimichurri',
        2 => 'kimchi',
        3 => 'miso_soup',
        4 => 'kefir',
        5 => 'sauerkraut',
        6 => 'kimchi',
        7 => 'miso_tahini_dressing',
    ];

    public static function mealNameForDay(int $dayNumber, MealPlanSlotType $slotType, int $slotIndex): string
    {
        if ($dayNumber < 1 || $dayNumber > 7) {
            throw new InvalidArgumentException("Day number must be 1–7, got {$dayNumber}");
        }

        $fixed = self::FIXED_SLOT_MEALS[$slotType->value][$slotIndex] ?? null;

        if ($fixed !== null) {
            return $fixed;
        }

        $index = $dayNumber - 1;

        return match ($slotType) {
            MealPlanSlotType::Breakfast => match ($slotIndex) {
                1 => self::EGG_BREAKFASTS[$index],
                2 => self::CHIA_DESSERTS[$index],
                default => throw new InvalidArgumentException("Invalid breakfast slot index {$slotIndex}"),
            },
            MealPlanSlotType::Main => match ($slotIndex) {
                1 => self::BEEF_MAINS[$index],
                2 => self::CHICKEN_PLATE_MAINS[$index],
                3 => self::CHICKEN_SALAD_MAINS[$index],
                4 => self::FISH_MAINS[$index],
                5 => self::LIVER_MAINS[$index],
                6 => self::VEGAN_MAINS[$index],
                default => throw new InvalidArgumentException("Invalid main slot index {$slotIndex}"),
            },
            MealPlanSlotType::Salad => match ($slotIndex) {
                1 => self::MICRO_DENSE_SIDE_SALADS[$index],
                default => throw new InvalidArgumentException("Invalid salad slot index {$slotIndex}"),
            },
            MealPlanSlotType::Dessert => match ($slotIndex) {
                1 => self::NUTRIENT_DENSE_DESSERTS[$index],
                default => throw new InvalidArgumentException("Invalid dessert slot index {$slotIndex}"),
            },
            MealPlanSlotType::Soup => match ($slotIndex) {
                1 => self::ROTATING_SOUPS[$index],
                default => throw new InvalidArgumentException("Invalid soup slot index {$slotIndex}; slot 2 is fixed in FIXED_SLOT_MEALS"),
            },
        };
    }

    public static function fermentedAnchorForDay(int $dayNumber): string
    {
        return self::FERMENTED_ANCHOR_BY_DAY[max(1, min(7, $dayNumber))] ?? 'kimchi';
    }

    public static function mainContainsEgg(string $mainName): bool
    {
        return in_array($mainName, self::EGG_MAIN_NAMES, true);
    }

    /**
     * @return list<string>
     */
    public static function allScheduledMealNames(): array
    {
        $names = [];

        foreach (self::FIXED_SLOT_MEALS as $byIndex) {
            foreach ($byIndex as $mealName) {
                $names[] = $mealName;
            }
        }

        foreach ([
            self::ROTATING_SOUPS,
            self::NUTRIENT_DENSE_DESSERTS,
            self::CHIA_DESSERTS,
            self::EGG_BREAKFASTS,
            self::BEEF_MAIN_POOL,
            self::CHICKEN_PLATE_MAINS,
            self::CHICKEN_SALAD_MAINS,
            self::FISH_MAINS,
            self::LIVER_MAINS,
            self::BEEF_MAINS,
            self::VEGAN_MAIN_POOL,
            self::VEGAN_MAINS,
            self::MICRO_DENSE_SIDE_SALADS,
        ] as $list) {
            foreach ($list as $mealName) {
                $names[] = $mealName;
            }
        }

        return array_values(array_unique($names));
    }
}
