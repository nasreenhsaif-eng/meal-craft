import type { MealDetailModel } from './MealDetailView';

export const mealDetailViewFixture: MealDetailModel = {
    shortDescription:
        'Seared salmon over lemon herb quinoa with roasted asparagus — bright citrus, tender fish, and nutty grains.',
    hasG6pdTrigger: false,
    sickleCellHighlights: ['Folate', 'B12', 'Zinc'],
    cyclePhases: ['Ovulatory'],
    dietaryTags: ['Hormone Feast', 'High Protein', 'Gluten-Free', 'Dairy-Free'],
    safetyAlerts: [
        { label: 'Fish', variant: 'allergy' },
        { label: 'Sesame', variant: 'allergy' },
    ],
    nutritionalData: {
        valueColumnLabel: 'Total (meal)',
        sections: [
            {
                title: 'Macros',
                rows: [
                    { label: 'Total calories', value: '612' },
                    { label: 'Protein (g)', value: '42.5', valueClass: 'text-[#916A00]' },
                    { label: 'Fats (g)', value: '22.0', valueClass: 'text-[#2F4C9B]' },
                    { label: 'Carbs (g)', value: '34.6', valueClass: 'text-[#8F55A8]' },
                    { label: 'Net carbs (g)', value: '28.4' },
                    { label: 'Fiber (g)', value: '6.2' },
                    { label: 'Sugar (g)', value: '4.1' },
                ],
            },
            {
                title: 'Vitamins',
                rows: [
                    { label: 'Vitamin A (mcg RAE)', value: '580' },
                    { label: 'Vitamin C (mg)', value: '38.2' },
                    { label: 'Vitamin D (mcg)', value: '12.4' },
                    { label: 'Vitamin E (mg)', value: '4.2' },
                    { label: 'Vitamin K2 (mcg)', value: '210' },
                    { label: 'Folate B9 (mcg)', value: '186' },
                    { label: 'Vitamin B12 (mcg)', value: '4.8' },
                    { label: 'Vitamin B6 (mg)', value: '1.1' },
                ],
            },
            {
                title: 'Minerals',
                rows: [
                    { label: 'Calcium (mg)', value: '120' },
                    { label: 'Iron (mg)', value: '3.4' },
                    { label: 'Magnesium (mg)', value: '128' },
                    { label: 'Potassium (mg)', value: '980' },
                    { label: 'Zinc (mg)', value: '2.9' },
                    { label: 'Sodium (mg)', value: '420' },
                ],
            },
        ],
    },
    ingredients: [
        '6 oz wild-caught salmon fillet, patted dry',
        '1 cup cooked quinoa, cooled slightly',
        '1 bunch asparagus, woody ends trimmed',
        '2 tbsp extra-virgin olive oil',
        '1 lemon — zest and 2 tbsp juice',
        '2 cloves garlic, minced',
        '2 tbsp fresh dill, chopped',
        'Sea salt and cracked black pepper',
    ],
    instructions: [
        'Heat the oven to 425°F (220°C). Toss asparagus with half the oil, salt, and pepper; roast 12–14 minutes until tender-crisp.',
        'Season salmon on both sides. Sear skin-side down in an oven-safe skillet over medium-high heat until the skin is crisp, about 4 minutes.',
        'Flip, add garlic and lemon zest to the pan; transfer to the oven for 6–8 minutes until the salmon flakes easily.',
        'Fold quinoa with lemon juice, dill, remaining oil, and seasoning. Plate quinoa, top with salmon and asparagus, and finish with extra dill.',
    ],
};

/** Document / Storybook shot — library meal “Salmon Cashew Cream & Roasted Mixed Vegetables”. */
export const salmonCashewCreamMealDetailFixture: MealDetailModel = {
    shortDescription:
        'Pan-roasted salmon smothered in dairy-free garlic cashew cream with house roasted mixed vegetables, finished with fresh parsley.',
    hasG6pdTrigger: false,
    sickleCellHighlights: ['Vitamin D', 'Omega-3', 'Selenium'],
    cyclePhases: ['Follicular'],
    dietaryTags: ['Dairy-free', 'Gluten-free'],
    safetyAlerts: [
        { label: 'Fish', variant: 'allergy' },
        { label: 'Nuts', variant: 'allergy' },
    ],
    nutritionalData: {
        valueColumnLabel: 'Total (meal)',
        sections: [
            {
                title: 'Macros',
                rows: [
                    { label: 'Total calories', value: '485' },
                    { label: 'Protein (g)', value: '38.2', valueClass: 'text-[#916A00]' },
                    { label: 'Fats (g)', value: '28.4', valueClass: 'text-[#2F4C9B]' },
                    { label: 'Carbs (g)', value: '14.6', valueClass: 'text-[#8F55A8]' },
                    { label: 'Net carbs (g)', value: '11.2' },
                    { label: 'Fiber (g)', value: '3.4' },
                    { label: 'Sugar (g)', value: '4.8' },
                ],
            },
            {
                title: 'Vitamins',
                rows: [
                    { label: 'Vitamin A (mcg RAE)', value: '420' },
                    { label: 'Vitamin C (mg)', value: '22.0' },
                    { label: 'Vitamin D (mcg)', value: '14.8' },
                    { label: 'Vitamin E (mg)', value: '3.1' },
                    { label: 'Folate B9 (mcg)', value: '64' },
                    { label: 'Vitamin B12 (mcg)', value: '5.2' },
                    { label: 'Vitamin B6 (mg)', value: '0.9' },
                ],
            },
            {
                title: 'Minerals',
                rows: [
                    { label: 'Calcium (mg)', value: '48' },
                    { label: 'Iron (mg)', value: '1.8' },
                    { label: 'Magnesium (mg)', value: '62' },
                    { label: 'Potassium (mg)', value: '740' },
                    { label: 'Zinc (mg)', value: '1.4' },
                    { label: 'Sodium (mg)', value: '310' },
                ],
            },
        ],
    },
    ingredients: [
        'Salmon (Raw) — 150 g',
        'Cashew Cream (Base) — 20 g',
        'Roasted Mixed Vegetables (Base) — 90 g',
        'Garlic (Raw) — 5 g',
        'Lemon Juice — 5 g',
        'Parsley — 3 g',
    ],
    ingredientSections: [
        {
            title: 'Main / plated portions',
            items: [
                { line: '150g Salmon (raw, before cooking)', ingredientId: 1, isBaseRecipe: false },
                {
                    line: '90g Roasted Mixed Vegetables (cooked plated portion)',
                    ingredientId: 2,
                    isBaseRecipe: true,
                    hasDiyBreakdown: true,
                },
            ],
        },
        {
            title: 'Seasonings / spices',
            items: [{ line: '1 clove Garlic (Raw)', ingredientId: 3, isBaseRecipe: false }],
        },
        {
            title: 'Sauces & dressings',
            items: [
                {
                    line: '20g Cashew Cream (cooked plated portion)',
                    ingredientId: 4,
                    isBaseRecipe: true,
                    hasDiyBreakdown: true,
                },
            ],
        },
        {
            title: 'Garnish',
            items: [{ line: '3g Fresh Parsley', ingredientId: 5, isBaseRecipe: false }],
        },
    ],
    instructions: [
        'Prepare Roasted Mixed Vegetables (Base) per base recipe instructions.',
        'Pan-roast salmon fillet until cooked through, 4–5 minutes per side.',
        'Warm Cashew Cream (Base) with minced garlic and lemon juice until silky; spoon over salmon.',
        'Serve salmon with cashew cream and roasted mixed vegetables.',
        'Garnish with chopped fresh parsley.',
    ],
};
