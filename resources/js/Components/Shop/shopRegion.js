export const SHOP_REGION_STORAGE_KEY = 'mealcraft.shop.region';

/**
 * @param {string} [fallback]
 * @returns {string}
 */
export function readStoredShopRegion(fallback = 'GLOBAL') {
    if (typeof window === 'undefined') {
        return fallback;
    }

    try {
        const stored = window.localStorage.getItem(SHOP_REGION_STORAGE_KEY);

        return stored && stored.trim() !== '' ? stored.trim().toUpperCase() : fallback;
    } catch {
        return fallback;
    }
}

/**
 * @param {string} region
 */
export function writeStoredShopRegion(region) {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.localStorage.setItem(SHOP_REGION_STORAGE_KEY, String(region).toUpperCase());
    } catch {
        // Ignore private-mode storage failures.
    }
}

/**
 * @param {{ links?: Array<{ region_code?: string, is_primary?: boolean }>, primary_link?: object | null }} product
 * @param {string} region
 */
export function resolveProductLink(product, region) {
    const links = Array.isArray(product?.links) ? product.links : [];
    const normalized = String(region || 'GLOBAL').toUpperCase();
    const exact = links.filter((link) => String(link.region_code).toUpperCase() === normalized);
    const exactPrimary = exact.find((link) => link.is_primary);

    if (exactPrimary) {
        return exactPrimary;
    }

    if (exact.length > 0) {
        return exact[0];
    }

    const anyPrimary = links.find((link) => link.is_primary);

    if (anyPrimary) {
        return anyPrimary;
    }

    return links.find((link) => String(link.region_code).toUpperCase() === 'GLOBAL') ?? product?.primary_link ?? null;
}

/**
 * @param {Array<{ region_code?: string, is_primary?: boolean, id?: number }>} links
 * @param {{ id?: number } | null} primary
 */
export function fallbackProductLinks(links, primary) {
    const all = Array.isArray(links) ? links : [];

    return all.filter((link) => link.id !== primary?.id);
}
