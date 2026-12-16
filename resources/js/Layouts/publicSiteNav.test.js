import { describe, expect, it } from 'vitest';

import {
    PUBLIC_NAV,
    SHOP_NAV_CATEGORIES,
    isPublicNavActive,
    resolvePublicNavHref,
    shopCategoryHref,
} from './publicSiteNav.js';

describe('public site nav', () => {
    it('keeps Shop and Scanner in the main navbar', () => {
        const labels = PUBLIC_NAV.map((item) => item.label);

        expect(labels).toContain('Shop');
        expect(labels).toContain('Scanner');
        expect(PUBLIC_NAV.find((item) => item.id === 'shop')?.path).toBe('/shop');
        expect(PUBLIC_NAV.find((item) => item.id === 'scanner')?.path).toBe('/shop/scanner');
    });

    it('sends landing hash items to the homepage from shop routes', () => {
        const mealPlans = PUBLIC_NAV.find((item) => item.id === 'meal-plans');

        expect(resolvePublicNavHref(mealPlans, { variant: 'landing' })).toBe('#meal-plans');
        expect(resolvePublicNavHref(mealPlans, { variant: 'page' })).toBe('/#meal-plans');
        expect(resolvePublicNavHref({ path: '/shop' }, { variant: 'page' })).toBe('/shop');
    });

    it('marks shop and scanner as active on their public routes', () => {
        const shop = PUBLIC_NAV.find((item) => item.id === 'shop');
        const scanner = PUBLIC_NAV.find((item) => item.id === 'scanner');

        expect(isPublicNavActive(shop, { pathname: '/shop' })).toBe(true);
        expect(isPublicNavActive(shop, { pathname: '/shop/guides/pantry' })).toBe(true);
        expect(isPublicNavActive(shop, { pathname: '/shop/scanner' })).toBe(false);
        expect(isPublicNavActive(scanner, { pathname: '/shop/scanner' })).toBe(true);
        expect(isPublicNavActive(scanner, { pathname: '/shop' })).toBe(false);
    });

    it('lists Title Case shop categories for the mega menu', () => {
        const labels = SHOP_NAV_CATEGORIES.map((category) => category.label);

        expect(labels).toEqual([
            'Shop All',
            'Pantry & Ingredients',
            'Clean Supplements',
            'Non-Toxic Kitchenware',
            'Natural Textiles',
            'Clean Beauty & Scents',
        ]);
        expect(shopCategoryHref('all')).toBe('/shop');
        expect(shopCategoryHref('kitchenware')).toBe('/shop?category=kitchenware');
    });
});
