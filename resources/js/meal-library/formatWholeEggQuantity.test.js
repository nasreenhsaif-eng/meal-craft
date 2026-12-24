import { describe, expect, it } from 'vitest';

import {
    formatIngredientQuantityLine,
    formatShoppingEggAmount,
    formatWholeEggCount,
    formatWholeEggCountForServings,
    isWholeEggIngredientName,
} from './formatWholeEggQuantity.js';

describe('formatWholeEggCount', () => {
    it('formats clean 50 g multiples as egg counts', () => {
        expect(formatWholeEggCount('Egg', 50, 'g')).toBe('1 egg');
        expect(formatWholeEggCount('Eggs (Large)', 100, 'g')).toBe('2 eggs');
        expect(formatWholeEggCount('whole egg', 150, 'g')).toBe('3 eggs');
        expect(formatWholeEggCount('large egg', 200, 'grams')).toBe('4 eggs');
    });

    it('scales DIY servings before counting eggs', () => {
        expect(formatWholeEggCountForServings('Egg', 50, 'g', 3)).toBe('3 eggs');
        expect(formatIngredientQuantityLine('Egg', 50, 'g', { multiplier: 2 })).toBe('2 eggs');
        expect(formatIngredientQuantityLine('Egg', 50, 'g', { multiplier: 4 })).toBe('4 eggs');
    });

    it('keeps lookalike ingredients and egg whites in grams', () => {
        expect(isWholeEggIngredientName('Eggplant')).toBe(false);
        expect(isWholeEggIngredientName('Egg White')).toBe(false);
        expect(formatIngredientQuantityLine('Eggplant', 150, 'g')).toBe('150g Eggplant');
        expect(formatIngredientQuantityLine('Egg White', 100, 'g')).toBe('100g Egg White');
        expect(formatShoppingEggAmount('Eggplant', 150, 'g', '150 g')).toBe('150 g');
    });

    it('falls back to grams when the amount is not a clean egg count', () => {
        expect(formatWholeEggCount('Egg', 55, 'g')).toBeNull();
        expect(formatIngredientQuantityLine('Egg', 55, 'g')).toBe('55g Egg');
        expect(formatShoppingEggAmount('Egg', 55, 'g', '55 g')).toBe('55 g');
    });
});
