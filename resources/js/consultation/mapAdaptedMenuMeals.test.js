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
