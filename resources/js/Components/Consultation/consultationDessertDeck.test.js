import { describe, expect, it } from 'vitest';
import {
    capDeckPreservingSelection,
    consultationDessertDeckForDay,
    isGreekYogurtChiaDessertMeal,
} from './ChooseYourMeals.jsx';

/** @param {string} id @param {string} title */
function dessert(id, title) {
    return { id, title, mealType: 'Dessert' };
}

describe('consultationDessertDeckForDay', () => {
    it('caps dessert options at two even when chia would previously fill a third slot', () => {
        const catalog = [
            dessert('brownie', 'Chocolate Orange Brownie'),
            dessert('fruit', 'Fruit Salad Bowl'),
            dessert('chia-blueberry', 'Blueberry Walnut Greek Yogurt Chia Pudding'),
            dessert('chia-raspberry', 'Raspberry Cacao Greek Yogurt Chia Pudding'),
            dessert('muffin', 'Saffron Pumpkin Muffin'),
        ];

        const scheduled = [dessert('brownie', 'Chocolate Orange Brownie'), dessert('fruit', 'Fruit Salad Bowl')];

        const deck = consultationDessertDeckForDay(catalog, scheduled);

        expect(deck).toHaveLength(2);
        expect(deck.map((meal) => meal.id)).toEqual(['brownie', 'fruit']);
    });

    it('does not add extra chia desserts when one is already scheduled', () => {
        const catalog = [
            dessert('brownie', 'Chocolate Orange Brownie'),
            dessert('chia-blueberry', 'Blueberry Walnut Greek Yogurt Chia Pudding'),
            dessert('chia-raspberry', 'Raspberry Cacao Greek Yogurt Chia Pudding'),
        ];

        const scheduled = [dessert('chia-blueberry', 'Blueberry Walnut Greek Yogurt Chia Pudding')];

        const deck = consultationDessertDeckForDay(catalog, scheduled);

        expect(deck.map((meal) => meal.id)).toEqual(['chia-blueberry', 'brownie']);
    });

    it('keeps TBD Weekly Protocol desserts to baked + fruit only (chia is breakfast)', () => {
        const catalog = [
            dessert('brownie', 'Chocolate Orange Brownie'),
            dessert('fruit', 'Fruit Salad Bowl'),
            dessert('chia-blueberry', 'Blueberry Walnut Greek Yogurt Chia Pudding'),
            dessert('muffin', 'Saffron Pumpkin Muffin'),
        ];

        const scheduled = [
            dessert('brownie', 'Chocolate Orange Brownie'),
            dessert('fruit', 'Fruit Salad Bowl'),
            dessert('chia-blueberry', 'Blueberry Walnut Greek Yogurt Chia Pudding'),
        ];

        const deck = consultationDessertDeckForDay(catalog, scheduled, { preferBakedDesserts: true });

        expect(deck).toHaveLength(2);
        expect(deck.map((meal) => meal.id)).toEqual(['brownie', 'fruit']);
        expect(deck.some((meal) => isGreekYogurtChiaDessertMeal(meal))).toBe(false);
    });

    it('keeps a selected third dessert visible inside the two-card deck', () => {
        const catalog = [
            dessert('brownie', 'Chocolate Orange Brownie'),
            dessert('fruit', 'Fruit Salad Bowl'),
            dessert('chia-blueberry', 'Blueberry Walnut Greek Yogurt Chia Pudding'),
        ];

        const scheduled = [
            dessert('brownie', 'Chocolate Orange Brownie'),
            dessert('fruit', 'Fruit Salad Bowl'),
            dessert('chia-blueberry', 'Blueberry Walnut Greek Yogurt Chia Pudding'),
        ];

        const deck = consultationDessertDeckForDay(catalog, scheduled, {
            selectedIds: ['chia-blueberry'],
        });

        expect(deck).toHaveLength(2);
        expect(deck.map((meal) => meal.id)).toContain('chia-blueberry');
    });
});

describe('capDeckPreservingSelection', () => {
    it('replaces the last non-selected card so a later selected option stays visible', () => {
        const cards = [
            dessert('brownie', 'Chocolate Orange Brownie'),
            dessert('fruit', 'Fruit Salad Bowl'),
            dessert('muffin', 'Saffron Pumpkin Muffin'),
        ];

        expect(capDeckPreservingSelection(cards, ['muffin'], 2).map((meal) => meal.id)).toEqual([
            'brownie',
            'muffin',
        ]);
    });
});

describe('isGreekYogurtChiaDessertMeal', () => {
    it('matches Greek yogurt chia pudding titles', () => {
        expect(
            isGreekYogurtChiaDessertMeal({
                title: 'Blueberry Walnut Greek Yogurt Chia Pudding',
            }),
        ).toBe(true);
    });
});
