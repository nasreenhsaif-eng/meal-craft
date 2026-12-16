import { describe, expect, it } from 'vitest';

import {
    KITCHEN_AUDIT_MAX_SCORE,
    KITCHEN_AUDIT_SWAPS,
    buildKitchenAuditResult,
    kitchenAuditBand,
    kitchenwareShopHref,
    matchKitchenSwapProduct,
} from './kitchenAuditQuiz.js';

const perfect = { scratch: 'c', board: 'c', utensils: 'c', storage: 'c' };

describe('kitchen audit scoring', () => {
    it('scores a full cast-iron, wood, and glass kitchen as a non-toxic pro', () => {
        const result = buildKitchenAuditResult(perfect);

        expect(result.score).toBe(KITCHEN_AUDIT_MAX_SCORE);
        expect(result.band.name).toBe('Non-Toxic Pro');
        expect(result.band.color).toBe('#688744');
        expect(result.heading).toBe('Your Complete Non-Toxic Kit');
        expect(result.swaps.map((swap) => swap.name)).toEqual(KITCHEN_AUDIT_SWAPS.map((swap) => swap.name));
    });

    it('flags every swap and raises a toxic alert when each answer is the lowest', () => {
        const result = buildKitchenAuditResult({
            scratch: 'a',
            board: 'a',
            utensils: 'a',
            storage: 'a',
        });

        expect(result.score).toBe(0);
        expect(result.band.name).toBe('Toxic Alert');
        expect(result.band.color).toBe('#D94848');
        expect(result.heading).toBe('Essential Tool Swaps');
        expect(result.swaps.map((swap) => swap.swapKey)).toEqual([
            'wooden-utensils',
            'cookware',
            'cutting-board',
            'food-storage',
        ]);
    });

    it('puts only the flagged swaps first in kit order for a mid score', () => {
        const result = buildKitchenAuditResult({
            scratch: 'b',
            board: 'c',
            utensils: 'c',
            storage: 'b',
        });

        expect(result.score).toBe(6);
        expect(result.band.name).toBe('Getting There');
        expect(result.band.color).toBe('#D49B2A');
        expect(result.swaps.map((swap) => swap.name)).toEqual(['Cast Iron Skillet', 'Glass Storage Containers']);
    });

    it('treats metal utensils on non-stick as a zero-point wooden utensil swap', () => {
        const result = buildKitchenAuditResult({
            scratch: 'c',
            board: 'c',
            utensils: 'b',
            storage: 'c',
        });

        expect(result.score).toBe(6);
        expect(result.swaps.map((swap) => swap.swapKey)).toEqual(['wooden-utensils']);
    });

    it('keeps a single one-point miss in the pro band without the full kit heading', () => {
        const result = buildKitchenAuditResult({
            scratch: 'b',
            board: 'c',
            utensils: 'c',
            storage: 'c',
        });

        expect(result.score).toBe(7);
        expect(kitchenAuditBand(7).id).toBe('pro');
        expect(result.heading).toBe('Essential Tool Swaps');
        expect(result.swaps).toHaveLength(1);
    });

    it('matches a swap to the shop product that shares its swap key', () => {
        const product = matchKitchenSwapProduct(KITCHEN_AUDIT_SWAPS[1], [
            { swap_key: 'stainless-cookware', name: 'Stainless Steel Saucepan' },
            { swap_key: 'cookware', name: 'Cast Iron Skillet' },
        ]);

        expect(product?.name).toBe('Cast Iron Skillet');
    });

    it('sends a result to the matching non-toxic kitchenware product', () => {
        expect(kitchenwareShopHref('cast-iron-skillet')).toBe(
            '/shop?category=non-toxic-kitchenware#product-cast-iron-skillet',
        );
        expect(kitchenwareShopHref()).toBe('/shop?category=non-toxic-kitchenware');
    });
});
