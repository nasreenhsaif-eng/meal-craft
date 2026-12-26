<?php

namespace App\Services;

use App\Enums\MealPlanSlotType;
use InvalidArgumentException;

/**
 * Seven-day Ketobiotic weekly plan: same 14-slot template as Balanced, using live tiers IDs only.
 *
 * Breakfast 1 — low-carb savory egg (rotates). Breakfast 2 — honey-free chia (433, 392, 396).
 * Mains 1–6 — one beef, one chicken meal, one chicken salad, one fish, one liver, one vegan plate every day.
 * Each category uses 7 unique meals across the week (42 unique mains, 0 repeats).
 * Salad 1 — rotates 301, 409, 408, 371, 320, 336. Salad 2 — Classic Garden Salad 294 every day.
 * Dessert 1 — Berry, Coconut Meat & Nut Salad. Dessert 2 — rotating low-sugar desserts, never 433.
 * Soup 1 — rotating soup. Soup 2 — Bone Broth Cup.
 */
final class KetobioticWeeklyRotationSchedule
{
    public const CHIA_BREAKFAST_ID = 433;

    public const SPICED_CRUNCH_CHIA_ID = 392;

    public const CACAO_ALMOND_CHIA_ID = 396;

    public const BONE_BROTH_ID = 304;

    public const CLASSIC_GARDEN_SALAD_ID = 294;

    public const BERRY_COCONUT_NUT_SALAD_ID = 436;

    /** @var list<int> Honey-sweetened Greek yogurt chia bowls that still use base 199. */
    public const EXCLUDED_HONEY_CHIA_IDS = [309, 391, 393, 394, 395, 397];

    /** @var list<int> Honey-free Ketobiotic chia breakfasts. */
    public const KETOBIOTIC_CHIA_BREAKFAST_IDS = [433, 392, 396];

    /** @var list<int> Tier 3 high-carb / glaze mains. */
    public const EXCLUDED_MAIN_IDS = [283, 328, 287];

    /** @var list<int> High-sugar fruit salads kept out of the Ketobiotic side rotation. */
    public const EXCLUDED_SIDE_SALAD_IDS = [361];

    /** @var list<int> */
    public const SWAPPED_KETOBIOTIC_MAIN_IDS = [333, 369, 453, 384, 450, 327, 288, 451, 329, 452, 410, 438, 365, 364, 439, 440, 441, 442, 443, 444, 445, 446, 447, 448, 449];

    /**
     * All 42 Ketobiotic-tagged mains used by the weekly rotation.
     *
     * @var list<int>
     */
    public const KETOBIOTIC_MAIN_IDS = [
        318, 334, 347, 342, 370, 438, 365,
        450, 288, 451, 327, 367, 364, 439,
        339, 337, 332, 440, 441, 442, 443,
        452, 453, 329, 333, 369, 384, 410,
        387, 413, 389, 388, 406, 417, 444,
        317, 445, 446, 447, 448, 449, 437,
    ];

    /** @var list<int> Low-sugar Ketobiotic desserts. Chia pudding 433 stays in breakfast only. */
    public const KETOBIOTIC_DESSERT_IDS = [436, 426, 427, 428, 429, 430, 431, 432, 434, 435];

    /** @var list<int> */
    public const ROTATING_DESSERT_IDS = [426, 427, 428, 429, 430, 431, 432, 434, 435];

    /** @var array<int, string> */
    public const MEAL_NAMES = [
        284 => 'Grilled Chicken Tikka Salad w Quinoa & Cilantro Lime Dressing',
        288 => 'Spicy Harissa Grilled Chicken w Roasted Cauliflower & Zucchini',
        292 => 'Vegan Butternut Squash, Lentil & Peanut Stew w Brown Rice',
        294 => 'Classic Garden Salad',
        298 => 'Vegan Mushroom Soup',
        301 => 'Kimchi Purslane Side Salad',
        303 => 'Miso Mushroom Soup',
        304 => 'Bone Broth Cup',
        313 => 'Vegan Smoky Cauliflower & Lentil Stew w Quinoa Bread & Tahini',
        315 => 'Vegan Harissa Roasted Cauliflower & Chickpea Salad w Tahini Dressing',
        317 => 'Vegan Mushroom Bowl',
        318 => 'Grilled Beef Steak Ratatouille',
        319 => 'Vegan Sri Lankan Red Lentil Dal w Quinoa Bread',
        320 => 'Tomato Parsley Salad w Sumac Za’atar Dressing',
        324 => 'Blackened Chicken, Grilled Peppers & Onion Salad w Quinoa, Kale & Mustard Dressing',
        327 => 'Grilled Chicken Chimichurri',
        329 => 'Herb Coated Salmon w Broccoli & Roasted Vegetables',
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
        365 => 'Moroccan Meatballs',
        367 => 'Pesto Chicken Koosa Noodles',
        369 => 'Salmon Turmeric Cauliflower Rice',
        370 => 'Slow Cooked Beef and Mint Basil Koosa',
        371 => 'Spiced Cauliflower Chickpea Salad',
        374 => 'Tandoori Chicken Salad',
        375 => 'Tandoori Coconut Mint Salad',
        376 => 'Tomato Basil Soup',
        378 => 'Red Lentil Turmeric Soup',
        379 => 'Cauliflower Ginger Soup',
        382 => 'Thai Red Curry Chicken w Roasted Pumpkin',
        384 => 'Blackened Salmon in Creamy Cajun Sauce w Cauliflower Rice',
        387 => 'Seared Beef Liver w Caramelized Onion, Spinach & Chimichurri',
        388 => 'Beef & Liver Kefta w Herb Salad & Tahini',
        389 => 'Sautéed Chicken Liver w Rocca',
        392 => 'Spiced Crunch Greek Yogurt Chia Pudding',
        396 => 'Cacao & Almond Greek Yogurt Chia',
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
        436 => 'Berry, Coconut Meat & Nut Salad',
        437 => 'Tahini Roasted Cauliflower, Avocado & Hemp Bowl',
        438 => 'Beef Bibimbap',
        439 => 'Thai Red Curry Chicken w Roasted Pumpkin',
        440 => 'Grilled Chicken Tikka Salad w Cilantro Lime Dressing',
        441 => 'Blackened Chicken, Grilled Peppers & Onion Salad w Kale & Mustard Dressing',
        442 => 'Tandoori Chicken Salad',
        443 => 'Tandoori Coconut Mint Salad',
        444 => 'Spiced Beef & Liver Meatballs w Roasted Tomato Cauliflower Rice',
        445 => 'Vegan Butternut Squash & Peanut Stew w Cauliflower Rice',
        446 => 'Vegan Smoky Cauliflower Stew w Tahini',
        447 => 'Vegan Harissa Roasted Cauliflower Salad w Tahini Dressing',
        448 => 'Vegan Sri Lankan Cauliflower Stew w Tahini',
        449 => 'Baked Eggplant w Tahini & Rocca',
        450 => 'Rosemary Garlic Chicken w Mushroom, Spinach & Broccoli',
        451 => 'Pepper Chicken in Creamy Cajun Sauce w Roasted Cauliflower',
        452 => 'Leek & Salmon in Capers, Lemon & Dill Sauce w Zucchini',
        453 => 'Garlic Lemon Salmon, Dill Tarragon Cauliflower Rice & Spicy Green Chilli Sauce',
    ];

    /** @var array<string, array<int, int>> */
    public const FIXED_SLOT_MEALS = [
        MealPlanSlotType::Salad->value => [
            2 => self::CLASSIC_GARDEN_SALAD_ID,
        ],
        MealPlanSlotType::Soup->value => [
            2 => self::BONE_BROTH_ID,
        ],
        MealPlanSlotType::Dessert->value => [
            1 => self::BERRY_COCONUT_NUT_SALAD_ID,
        ],
    ];

    /** @var list<int> */
    public const SAVORY_BREAKFASTS = [415, 404, 398, 403, 399, 356, 400];

    /** @var list<int> Honey-free chia options for breakfast slot 2. */
    public const ROTATING_CHIA_BREAKFASTS = [433, 392, 396, 433, 392, 396, 433];

    /** @var list<int> */
    public const BEEF_MAIN_IDS = [318, 334, 347, 342, 370, 438, 365];

    /** @var list<int> */
    public const CHICKEN_MEAL_IDS = [450, 288, 451, 327, 367, 364, 439];

    /** @var list<int> */
    public const CHICKEN_SALAD_MEAL_IDS = [339, 337, 332, 440, 441, 442, 443];

    /** @var list<int> */
    public const FISH_MAIN_IDS = [452, 453, 329, 333, 369, 384, 410];

    /** @var list<int> */
    public const LIVER_MAIN_IDS = [387, 413, 389, 388, 406, 417, 444];

    /** @var list<int> */
    public const VEGAN_MAIN_IDS = [317, 445, 446, 447, 448, 449, 437];

    /**
     * Six mains per day: beef, chicken meal, chicken salad, fish, liver, vegan.
     * Each category uses 7 unique meals across Days 1–7.
     *
     * @var array<int, array<int, int>>
     */
    public const MAIN_ROTATION = [
        1 => [1 => 318, 2 => 450, 3 => 339, 4 => 333, 5 => 387, 6 => 317],
        2 => [1 => 334, 2 => 288, 3 => 337, 4 => 369, 5 => 413, 6 => 445],
        3 => [1 => 347, 2 => 451, 3 => 332, 4 => 384, 5 => 389, 6 => 446],
        4 => [1 => 342, 2 => 327, 3 => 440, 4 => 452, 5 => 388, 6 => 447],
        5 => [1 => 370, 2 => 367, 3 => 441, 4 => 453, 5 => 406, 6 => 448],
        6 => [1 => 438, 2 => 364, 3 => 442, 4 => 329, 5 => 417, 6 => 449],
        7 => [1 => 365, 2 => 439, 3 => 443, 4 => 410, 5 => 444, 6 => 437],
    ];

    /** @var list<int> Ketobiotic salads rotated through slot 1. Classic Garden Salad stays in slot 2. */
    public const SIDE_SALADS = [301, 409, 408, 371, 320, 336, 301];

    /** @var list<int> */
    public const KETOBIOTIC_SALAD_IDS = [301, 409, 408, 371, 320, 336, 294];

    /** @var list<int> Lower-carb Ketobiotic soups for slot 1. Slot 2 stays Bone Broth Cup. */
    public const ROTATING_SOUPS = [379, 376, 303, 335, 379, 376, 303];

    /** @var list<int> */
    public const KETOBIOTIC_SOUP_IDS = [379, 376, 303, 335, 304];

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
                2 => self::ROTATING_CHIA_BREAKFASTS[$index],
                default => throw new InvalidArgumentException("Invalid breakfast slot index {$slotIndex}"),
            },
            MealPlanSlotType::Main => self::MAIN_ROTATION[$dayNumber][$slotIndex]
                ?? throw new InvalidArgumentException("Invalid main slot index {$slotIndex}"),
            MealPlanSlotType::Salad => match ($slotIndex) {
                1 => self::SIDE_SALADS[$index],
                default => throw new InvalidArgumentException("Invalid salad slot index {$slotIndex}; slot 2 is fixed in FIXED_SLOT_MEALS"),
            },
            MealPlanSlotType::Dessert => match ($slotIndex) {
                2 => self::ROTATING_DESSERT_IDS[$index],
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
