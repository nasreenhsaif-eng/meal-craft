<?php

namespace App\Services;

use App\Enums\MealPlanSlotType;
use InvalidArgumentException;

/**
 * Seven-day Ketobiotic weekly plan: same 14-slot template as Balanced, using live tiers IDs only.
 *
 * Breakfast 1 — low-carb savory egg (rotates). Breakfast 2 — honey-free coconut chia (fixed 433).
 * Main 1 — chicken plate. Main 2 — chicken salad. Main 3 — fish.
 * Main 4 — beef. Main 5 — liver. Main 6 — vegan.
 * Salad 1 — rotating low-carb side. Salad 2 — Classic Garden Salad.
 * Dessert 1/2 — Ketobiotic low-sugar desserts. Soup 1 — rotating soup. Soup 2 — Bone Broth Cup.
 */
final class KetobioticWeeklyRotationSchedule
{
    public const CHIA_BREAKFAST_ID = 433;

    public const BONE_BROTH_ID = 304;

    public const CLASSIC_GARDEN_SALAD_ID = 294;

    /** @var list<int> Honey-sweetened Greek yogurt chia bowls that use base 199. */
    public const EXCLUDED_HONEY_CHIA_IDS = [309, 391, 392, 393, 394, 395, 396, 397];

    /** @var list<int> Tier 3 high-carb / glaze mains. */
    public const EXCLUDED_MAIN_IDS = [283, 328, 287];

    /** @var list<int> High-sugar fruit salads kept out of the Ketobiotic side rotation. */
    public const EXCLUDED_SIDE_SALAD_IDS = [361];

    /** @var list<int> */
    public const SWAPPED_KETOBIOTIC_MAIN_IDS = [333, 369, 322, 384, 282, 327, 288, 323, 329, 312, 410];

    /** @var list<int> */
    public const KETOBIOTIC_DESSERT_IDS = [426, 427, 428, 429, 430, 431, 432, 434, 435, 433];

    /** @var array<int, string> */
    public const MEAL_NAMES = [
        282 => 'Rosemary Garlic Chicken w Mushroom, Spinach & Roasted Sweet Potato',
        284 => 'Grilled Chicken Tikka Salad w Quinoa & Cilantro Lime Dressing',
        288 => 'Spicy Harissa Grilled Chicken w Roasted Sweet Potato & Zucchini',
        292 => 'Vegan Butternut Squash, Lentil & Peanut Stew w Brown Rice',
        294 => 'Classic Garden Salad',
        298 => 'Vegan Mushroom Soup',
        301 => 'Kimchi Purslane Side Salad',
        303 => 'Miso Mushroom Soup',
        304 => 'Bone Broth Cup',
        312 => 'Leek & Salmon in Capers, Lemon & Dill Sauce w Roasted Potato',
        313 => 'Vegan Smoky Cauliflower & Lentil Stew w Quinoa Bread & Tahini',
        315 => 'Vegan Harissa Roasted Cauliflower & Chickpea Salad w Tahini Dressing',
        317 => 'Vegan Mushroom Bowl',
        318 => 'Grilled Beef Steak Ratatouille & Saffron Rice',
        319 => 'Vegan Sri Lankan Red Lentil Dal w Quinoa Bread',
        320 => 'Tomato Parsley Salad w Sumac Za’atar Dressing',
        322 => 'Garlic Lemon Salmon, Dill Tarragon Rice & Spicy Green Chilli Sauce',
        323 => 'Pepper Chicken in Creamy Cajun Sauce w Roasted Potato',
        324 => 'Blackened Chicken, Grilled Peppers & Onion Salad w Quinoa, Kale & Mustard Dressing',
        327 => 'Grilled Chicken Chimichurri',
        329 => 'Herb Coated Salmon & Roasted Potato',
        332 => 'Mediterranean Crunch Salad',
        333 => 'Pan Seared Hamour',
        334 => 'Persian Herb Beef Stew',
        335 => 'Butternut Squash Soup',
        336 => 'Roasted Eggplant Rocca Salad',
        337 => 'Rosemary Chicken Rocca Salad',
        339 => 'Turmeric Chicken Kale Salad',
        340 => 'Baked Eggplant Lentils Hummus',
        341 => 'Beef Bibimbap',
        342 => 'Beef Shawarma Platter',
        343 => 'Beef White Bean Stew',
        347 => 'Sumac Beef Baba Ghanoush',
        356 => 'Kuku Sabzi Egg Muffins',
        361 => 'Coconut Grapefruit Salad',
        364 => 'Lemon Chicken Eggplant',
        367 => 'Pesto Chicken Koosa Noodles',
        369 => 'Salmon Turmeric Rice',
        370 => 'Slow Cooked Beef and Mint Basil Koosa',
        371 => 'Spiced Cauliflower Chickpea Salad',
        374 => 'Tandoori Chicken Salad',
        375 => 'Tandoori Coconut Mint Salad',
        376 => 'Tomato Basil Soup',
        378 => 'Red Lentil Turmeric Soup',
        379 => 'Cauliflower Ginger Soup',
        382 => 'Thai Red Curry Chicken w Roasted Pumpkin',
        384 => 'Blackened Salmon in Creamy Cajun Sauce w Brown Herbal Rice',
        387 => 'Seared Beef Liver w Caramelized Onion, Spinach & Chimichurri',
        388 => 'Beef & Liver Kefta w Herb Salad & Tahini',
        389 => 'Sautéed Chicken Liver w Pomegranate Molasses, Quinoa Flatbread & Rocca',
        398 => 'Halloumi & Spinach Scramble',
        399 => 'Greek Yogurt & Parmesan Frittata',
        400 => 'Feta & Herb Open Omelet',
        403 => 'Halloumi Egg Stack',
        404 => 'Feta & Dill Egg Muffins',
        405 => 'Spiced Beef & Liver Meatballs w Roasted Tomato Quinoa',
        406 => 'Beef & Liver Stuffed Zucchini w Marinara & Basil',
        407 => 'Miso Carrot Ginger Soup',
        408 => 'Tahini Purslane Pepper Salad',
        409 => 'Sauerkraut & Rocca Salad',
        410 => 'Grilled Mackerel w Roasted Vegetables',
        413 => 'Sautéed Chicken Liver w Garlicky Cabbage & Peppers',
        415 => 'Gouda & Spinach Scramble',
        417 => 'Peri Peri Chicken Liver w Zucchini Bread',
        426 => 'Dark Cacao & Avocado Mousse',
        427 => 'Whipped Greek Yogurt & Crushed Raspberry Cup',
        428 => 'Roasted Hazelnut & Dark Chocolate Bark',
        429 => 'Tahini & Sea Salt Sesame Bites',
        430 => 'Lemon-Olive Oil Almond Mini Cakes',
        431 => 'Cardamom Pecan Coconut Fat Bites',
        432 => 'Spiced Panna Cotta (Cinnamon & Vanilla)',
        433 => 'Coconut Cacao Chia Pudding',
        434 => 'Chocolatey Chia Fat Bombs',
        435 => 'Mixed-Nut Coconut Fat Bombs',
    ];

    /** @var array<string, array<int, int>> */
    public const FIXED_SLOT_MEALS = [
        MealPlanSlotType::Breakfast->value => [
            2 => self::CHIA_BREAKFAST_ID,
        ],
        MealPlanSlotType::Salad->value => [
            2 => self::CLASSIC_GARDEN_SALAD_ID,
        ],
        MealPlanSlotType::Soup->value => [
            2 => self::BONE_BROTH_ID,
        ],
    ];

    /** @var list<int> */
    public const SAVORY_BREAKFASTS = [415, 404, 398, 403, 399, 356, 400];

    /** @var list<int> */
    public const CHICKEN_PLATE_MAINS = [282, 327, 288, 323, 382, 364, 367];

    /** @var list<int> */
    public const CHICKEN_SALAD_MAINS = [332, 339, 337, 324, 284, 374, 375];

    /** @var list<int> */
    public const FISH_MAINS = [333, 369, 322, 384, 329, 312, 410];

    /** @var list<int> */
    public const BEEF_MAINS = [347, 342, 370, 343, 341, 334, 318];

    /** @var list<int> */
    public const LIVER_MAINS = [388, 406, 417, 405, 413, 389, 387];

    /** @var list<int> */
    public const VEGAN_MAINS = [315, 340, 317, 319, 313, 292, 315];

    /** @var list<int> */
    public const SIDE_SALADS = [301, 409, 408, 371, 320, 336, 301];

    /** @var list<int> */
    public const ROTATING_SOUPS = [335, 303, 376, 379, 298, 407, 378];

    public static function mealIdForDay(int $dayNumber, MealPlanSlotType $slotType, int $slotIndex): int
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
                1 => self::SAVORY_BREAKFASTS[$index],
                default => throw new InvalidArgumentException("Invalid breakfast slot index {$slotIndex}"),
            },
            MealPlanSlotType::Main => match ($slotIndex) {
                1 => self::CHICKEN_PLATE_MAINS[$index],
                2 => self::CHICKEN_SALAD_MAINS[$index],
                3 => self::FISH_MAINS[$index],
                4 => self::BEEF_MAINS[$index],
                5 => self::LIVER_MAINS[$index],
                6 => self::VEGAN_MAINS[$index],
                default => throw new InvalidArgumentException("Invalid main slot index {$slotIndex}"),
            },
            MealPlanSlotType::Salad => match ($slotIndex) {
                1 => self::SIDE_SALADS[$index],
                default => throw new InvalidArgumentException("Invalid salad slot index {$slotIndex}"),
            },
            MealPlanSlotType::Dessert => match ($slotIndex) {
                1 => self::KETOBIOTIC_DESSERT_IDS[$index],
                2 => self::KETOBIOTIC_DESSERT_IDS[($index + 7) % count(self::KETOBIOTIC_DESSERT_IDS)],
                default => throw new InvalidArgumentException("Invalid dessert slot index {$slotIndex}"),
            },
            MealPlanSlotType::Soup => match ($slotIndex) {
                1 => self::ROTATING_SOUPS[$index],
                default => throw new InvalidArgumentException("Invalid soup slot index {$slotIndex}; slot 2 is fixed in FIXED_SLOT_MEALS"),
            },
        };
    }

    public static function mealNameForDay(int $dayNumber, MealPlanSlotType $slotType, int $slotIndex): string
    {
        return self::mealNameForId(self::mealIdForDay($dayNumber, $slotType, $slotIndex));
    }

    public static function mealNameForId(int $mealId): string
    {
        $name = self::MEAL_NAMES[$mealId] ?? null;

        if ($name === null) {
            throw new InvalidArgumentException("Unknown Ketobiotic scheduled meal ID {$mealId}");
        }

        return $name;
    }

    /**
     * @return list<int>
     */
    public static function allScheduledMealIds(): array
    {
        $ids = [];

        foreach (range(1, 7) as $dayNumber) {
            foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
                $ids[] = self::mealIdForDay($dayNumber, $slotType, $slotIndex);
            }
        }

        return array_values(array_unique($ids));
    }

    /**
     * @return list<int>
     */
    public static function excludedMealIds(): array
    {
        return array_values(array_unique([
            ...self::EXCLUDED_HONEY_CHIA_IDS,
            ...self::EXCLUDED_MAIN_IDS,
            ...self::EXCLUDED_SIDE_SALAD_IDS,
        ]));
    }
}
