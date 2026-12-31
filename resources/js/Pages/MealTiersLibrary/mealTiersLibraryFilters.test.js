import { describe, expect, it } from 'vitest';
import {
    ALL_MEAL_TYPES,
    MEAL_TYPE_FILTER_OPTIONS,
    filterMealsByProtocolAndType,
    mealTypeBadgeLabel,
    mealTypeCountsForProtocol,
} from './mealTiersLibraryFilters.js';

const meals = [
    { id: '1', title: 'Berry oats', category: 'Breakfast', browseTab: 'breakfast', meal_plan_tags: ['Balanced'] },
    {
        id: '2',
        title: 'Grilled chicken plate',
        category: 'Meal',
        browseTab: 'chicken',
        proteinFamily: 'chicken',
        meal_plan_tags: ['Balanced', 'Ketobiotic'],
    },
    { id: '3', title: 'Garden salad', category: 'Side Salad', browseTab: 'side_salad', meal_plan_tags: ['Ketobiotic'] },
    { id: '4', title: 'Lentil soup', category: 'Soup', browseTab: 'soup', meal_plan_tags: ['Balanced'] },
    { id: '5', title: 'Cacao bites', category: 'Dessert', browseTab: 'dessert', meal_plan_tags: ['Ketobiotic'] },
    {
        id: '6',
        title: 'Blueberry Walnut Greek Yogurt Chia Pudding',
        category: 'Chia Pudding',
        browseTab: 'chia_pudding',
        meal_plan_tags: ['Balanced'],
    },
    {
        id: '7',
        title: 'Coconut Cacao Chia Pudding',
        category: 'Dessert',
        browseTab: 'dessert',
        diet_tags: ['Vegan'],
        isVegan: true,
        meal_plan_tags: ['Ketobiotic'],
    },
    {
        id: '8',
        title: 'Vegan lentil bowl',
        category: 'Meal',
        browseTab: 'vegan',
        diet_tags: ['Vegan'],
        isVegan: true,
        meal_plan_tags: ['Balanced'],
    },
    {
        id: '9',
        title: 'Baked salmon plate',
        category: 'Meal',
        browseTab: 'salmon',
        proteinFamily: 'fish',
        meal_plan_tags: ['Ketobiotic'],
    },
    {
        id: '10',
        title: 'Italian meatballs',
        category: 'Meal',
        browseTab: 'beef',
        proteinFamily: 'beef',
        meal_plan_tags: ['Balanced'],
    },
    { id: '11', title: 'Main crunch salad', category: 'Main Salad', browseTab: 'main_salad', meal_plan_tags: ['Ketobiotic'] },
];

describe('MEAL_TYPE_FILTER_OPTIONS', () => {
    it('lists the expanded meal type options in order', () => {
        expect(MEAL_TYPE_FILTER_OPTIONS.map((option) => option.label)).toEqual([
            'All types',
            'Breakfast',
            'Chia Pudding',
            'Meal',
            'Chicken meals',
            'Fish meals',
            'Beef',
            'Vegan',
            'Side Salad',
            'Soup',
            'Dessert',
        ]);
    });
});

describe('mealTypeBadgeLabel', () => {
    it('uses the same labels as the card badges', () => {
        expect(mealTypeBadgeLabel({ category: 'Breakfast' })).toBe('Breakfast');
        expect(mealTypeBadgeLabel({ category: 'Meal' })).toBe('Meal');
        expect(mealTypeBadgeLabel({ category: 'Side Salad' })).toBe('Side Salad');
        expect(mealTypeBadgeLabel({ category: 'Soup' })).toBe('Soup');
        expect(mealTypeBadgeLabel({ category: 'Dessert' })).toBe('Dessert');
        expect(mealTypeBadgeLabel({ category: 'Main Salad' })).toBe('Main Salad');
        expect(mealTypeBadgeLabel({ category: 'Chia Pudding' })).toBe('Chia Pudding');
    });
});

describe('mealTypeCountsForProtocol', () => {
    it('counts overlapping types independently for the selected protocol pill', () => {
        expect(mealTypeCountsForProtocol(meals, 'all')).toEqual({
            [ALL_MEAL_TYPES]: 11,
            Breakfast: 1,
            'Chia Pudding': 2,
            Meal: 5,
            chicken: 1,
            fish: 1,
            beef: 1,
            vegan: 2,
            'Side Salad': 1,
            Soup: 1,
            Dessert: 2,
        });

        expect(mealTypeCountsForProtocol(meals, 'balanced')).toEqual({
            [ALL_MEAL_TYPES]: 6,
            Breakfast: 1,
            'Chia Pudding': 1,
            Meal: 3,
            chicken: 1,
            fish: 0,
            beef: 1,
            vegan: 1,
            'Side Salad': 0,
            Soup: 1,
            Dessert: 0,
        });

        expect(mealTypeCountsForProtocol(meals, 'ketobiotic')).toEqual({
            [ALL_MEAL_TYPES]: 6,
            Breakfast: 0,
            'Chia Pudding': 1,
            Meal: 3,
            chicken: 1,
            fish: 1,
            beef: 0,
            vegan: 1,
            'Side Salad': 1,
            Soup: 0,
            Dessert: 2,
        });
    });
});

describe('filterMealsByProtocolAndType', () => {
    it('filters by protocol and overlapping meal type predicates', () => {
        expect(filterMealsByProtocolAndType(meals, 'balanced', 'Breakfast').map((meal) => meal.id)).toEqual(['1']);
        expect(filterMealsByProtocolAndType(meals, 'ketobiotic', 'chicken').map((meal) => meal.id)).toEqual(['2']);
        expect(filterMealsByProtocolAndType(meals, 'all', 'Meal').map((meal) => meal.id)).toEqual([
            '2',
            '8',
            '9',
            '10',
            '11',
        ]);
        expect(filterMealsByProtocolAndType(meals, 'all', 'Chia Pudding').map((meal) => meal.id)).toEqual(['6', '7']);
        expect(filterMealsByProtocolAndType(meals, 'ketobiotic', 'vegan').map((meal) => meal.id)).toEqual(['7']);
        expect(filterMealsByProtocolAndType(meals, 'all', 'Dessert').map((meal) => meal.id)).toEqual(['5', '7']);
        expect(filterMealsByProtocolAndType(meals, 'balanced', ALL_MEAL_TYPES).map((meal) => meal.id)).toEqual([
            '1',
            '2',
            '4',
            '6',
            '8',
            '10',
        ]);
    });
});
