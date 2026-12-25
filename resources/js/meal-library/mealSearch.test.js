import { describe, expect, it } from 'vitest';
import {
    filterMealsForCombobox,
    SCHEDULER_BREAKFAST_CATEGORIES,
    SCHEDULER_MEAL_CHOICE_CATEGORIES,
    SCHEDULER_SLOT_SECTIONS,
} from './mealSearch.ts';

const meals = [
    { id: 1, name: 'Berry oats bowl', category: 'Breakfast' },
    { id: 2, name: 'Grilled salmon plate', category: 'Meal' },
    { id: 3, name: 'Tomato basil soup', category: 'Soup' },
    { id: 4, name: 'Garden side salad', category: 'Side Salad' },
    { id: 5, name: 'Dark chocolate mousse', category: 'Dessert' },
    { id: 6, name: 'Blueberry walnut chia pudding', category: 'Chia Pudding' },
];

describe('filterMealsForCombobox', () => {
    it('filters breakfast slots to breakfast and chia pudding categories', () => {
        const results = filterMealsForCombobox(meals, 'berry', SCHEDULER_BREAKFAST_CATEGORIES);
        expect(results.map((m) => m.id).sort()).toEqual([1, 6].sort());
    });

    it('filters meal choice slots across meal, salad, dessert, and soup categories', () => {
        const results = filterMealsForCombobox(meals, 'a', SCHEDULER_MEAL_CHOICE_CATEGORIES);
        expect(results.map((m) => m.id).sort()).toEqual([2, 3, 4, 5].sort());
    });

    it('returns no matches for an empty query', () => {
        expect(filterMealsForCombobox(meals, '', SCHEDULER_MEAL_CHOICE_CATEGORIES)).toEqual([]);
    });
});

describe('SCHEDULER_SLOT_SECTIONS', () => {
    it('matches the backend weekly slot template counts', () => {
        expect(SCHEDULER_SLOT_SECTIONS.map((section) => [section.slotType, section.count])).toEqual([
            ['breakfast', 2],
            ['main', 6],
            ['salad', 2],
            ['dessert', 2],
            ['soup', 2],
        ]);
    });
});
