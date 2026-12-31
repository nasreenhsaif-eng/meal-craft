import { describe, expect, it } from 'vitest';

import {
    buildAdaptedMenuQueryString,
    mapAdaptedApiMealToConsultationMeal,
} from './mapAdaptedMenuMeals.js';

describe('mapAdaptedApiMealToConsultationMeal', () => {
    it('preserves the authored library calorie tab from the adapted menu payload', () => {
        const mapped = mapAdaptedApiMealToConsultationMeal({
            id: 12,
            name: 'Test Main',
            slot: 'main',
            library_calorie_tier: 600,
            is_scaled: false,
            adapted_nutrition: { calories: 598.4, protein: 40, carbs: 30, fat: 20 },
        });

        expect(mapped.library_calorie_tier).toBe(600);
        expect(mapped.libraryCalorieTier).toBe(600);
        expect(mapped.macros.calories).toBe(598);
        expect(mapped.isScaled).toBe(false);
    });

    it('preserves library tier id, exact grams, and stored nutrition micros', () => {
        const mapped = mapAdaptedApiMealToConsultationMeal({
            id: 366,
            name: 'Okra Beef Curry',
            slot: 'main',
            library_calorie_tier: 600,
            library_calorie_tier_id: 301,
            is_scaled: false,
            adapted_nutrition: {
                calories: 630,
                protein: 42.4,
                carbs: 38.1,
                fat: 22.6,
                iron: 4.75,
                vitamin_c: 12.3,
            },
            ingredients: [
                { id: 594, name: 'Okra Beef Curry (Base)', adapted_amount_grams: 410 },
                { id: 372, name: 'Steamed Basmati Rice (Base)', adapted_amount_grams: 110.25 },
            ],
        });

        expect(mapped.library_calorie_tier).toBe(600);
        expect(mapped.libraryCalorieTier).toBe(600);
        expect(mapped.library_calorie_tier_id).toBe(301);
        expect(mapped.libraryCalorieTierId).toBe(301);
        expect(mapped.adaptedIngredients).toEqual([
            { id: 594, name: 'Okra Beef Curry (Base)', adapted_amount_grams: 410 },
            { id: 372, name: 'Steamed Basmati Rice (Base)', adapted_amount_grams: 110.25 },
        ]);
        expect(mapped.adaptedIngredients[1].adapted_amount_grams).toBe(110.25);
        expect(mapped.detailView.nutrition.calories).toBe(630);
        expect(mapped.detailView.nutrition.iron).toBe(4.75);
        expect(mapped.detailView.nutrition.vitamin_c).toBe(12.3);
        expect(mapped.detailView.ingredients).toEqual([
            '410g Okra Beef Curry (Base)',
            '110.25g Steamed Basmati Rice (Base)',
        ]);
    });

    it('formats whole eggs as counts and leaves lookalikes in grams', () => {
        const mapped = mapAdaptedApiMealToConsultationMeal({
            id: 290,
            name: 'Hummus Egg Stack',
            slot: 'breakfast',
            adapted_nutrition: { calories: 400, protein: 20, carbs: 20, fat: 20 },
            ingredients: [
                { id: 158, name: 'Egg', adapted_amount_grams: 100 },
                { id: 159, name: 'Egg White', adapted_amount_grams: 100 },
                { id: 161, name: 'Eggplant', adapted_amount_grams: 150 },
            ],
        });

        expect(mapped.detailView.ingredients).toEqual(['2 eggs', '100g Egg White', '150g Eggplant']);
        expect(mapped.adaptedIngredients[0].adapted_amount_grams).toBe(100);
    });

    it('uses server kitchen cue lines for small spice amounts', () => {
        const mapped = mapAdaptedApiMealToConsultationMeal({
            id: 433,
            name: 'Coconut Cacao Chia Pudding',
            slot: 'dessert',
            adapted_nutrition: { calories: 117, protein: 2, carbs: 8, fat: 9 },
            ingredients: [
                { id: 1, name: 'Chia Seeds', adapted_amount_grams: 10, kitchen_cue_line: null },
                { id: 2, name: 'Cinnamon', adapted_amount_grams: 0.2, kitchen_cue_line: 'a pinch Cinnamon' },
                { id: 3, name: 'Sea Salt', adapted_amount_grams: 0.2, kitchen_cue_line: 'a pinch Sea Salt' },
            ],
        });

        expect(mapped.detailView.ingredients).toEqual(['10g Chia Seeds', 'a pinch Cinnamon', 'a pinch Sea Salt']);
        expect(mapped.adaptedIngredients[1].adapted_amount_grams).toBe(0.2);
    });

    it('omits the library calorie tab when the adapted payload does not include one', () => {
        const mapped = mapAdaptedApiMealToConsultationMeal({
            id: 13,
            name: 'Side',
            slot: 'side_salad',
            adapted_nutrition: { calories: 120, protein: 4, carbs: 10, fat: 6 },
        });

        expect(mapped.library_calorie_tier).toBeUndefined();
        expect(mapped.libraryCalorieTier).toBeUndefined();
        expect(mapped.library_calorie_tier_id).toBeUndefined();
        expect(mapped.libraryCalorieTierId).toBeUndefined();
    });
});

describe('buildAdaptedMenuQueryString', () => {
    it('does not send the unused plan_tier query param', () => {
        const query = buildAdaptedMenuQueryString({
            craftKey: 'full',
            dayOfWeek: 3,
            planTier: 2000,
        });

        expect(query).toContain('craft_key=full');
        expect(query).toContain('day_of_week=3');
        expect(query).not.toContain('plan_tier');
    });
});
