export const PUBLIC_SITE_SHELL = 'mx-auto w-full min-w-0 max-w-[1100px]';

export const PUBLIC_NAV = [
    { id: 'home', label: 'Home', hash: '#top' },
    { id: 'shop', label: 'Shop', path: '/shop' },
    { id: 'scanner', label: 'Scanner', path: '/shop/scanner' },
    { id: 'meal-plans', label: 'Meal Plans', hash: '#meal-plans' },
    { id: 'journey', label: 'My Journey', hash: '#journey' },
    { id: 'blog', label: 'Blog', hash: '#blog' },
    { id: 'philosophy', label: 'Philosophy', hash: '#philosophy' },
    { id: 'contact', label: 'Contact', hash: '#contact' },
];

export const FOOTER_MEAL_PLAN_NAMES = ['Balanced', 'Ketobiotic', 'Cycle Sync', 'Sickle Cell Warrior'];

export const SHOP_NAV_CATEGORIES = [
    { slug: 'all', label: 'Shop All' },
    { slug: 'ingredients', label: 'Pantry & Ingredients' },
    { slug: 'supplements', label: 'Clean Supplements' },
    { slug: 'kitchenware', label: 'Non-Toxic Kitchenware' },
    { slug: 'textiles', label: 'Natural Textiles' },
    { slug: 'beauty_scents', label: 'Clean Beauty & Scents' },
];

/**
 * @param {string} slug
 * @returns {string}
 */
export function shopCategoryHref(slug) {
    return slug === 'all' ? '/shop' : `/shop?category=${encodeURIComponent(slug)}`;
}

/**
 * Blog shares the My Journey story block until a dedicated blog page exists.
 *
 * @param {string} href
 * @returns {string}
 */
export function resolveLandingScrollHref(href) {
    return href === '#blog' ? '#journey' : href;
}

/**
 * @param {{ path?: string, hash?: string }} item
 * @param {{ variant?: 'landing' | 'page' }} [options]
 * @returns {string}
 */
export function resolvePublicNavHref(item, { variant = 'page' } = {}) {
    if (item.path) {
        return item.path;
    }

    if (variant === 'landing') {
        return item.hash ?? '#top';
    }

    return `/${item.hash ?? '#top'}`;
}

/**
 * @param {{ id: string, path?: string, hash?: string }} item
 * @param {{ variant?: 'landing' | 'page', pathname?: string, activeHash?: string }} [options]
 * @returns {boolean}
 */
export function isPublicNavActive(item, { variant = 'page', pathname = '', activeHash = '#top' } = {}) {
    if (item.id === 'shop') {
        return pathname === '/shop' || pathname.startsWith('/shop/guides');
    }

    if (item.id === 'scanner') {
        return pathname === '/shop/scanner';
    }

    if (item.path) {
        return pathname === item.path;
    }

    if (variant === 'landing') {
        return activeHash === item.hash;
    }

    return false;
}

/**
 * @returns {string}
 */
export function landingNavigationType() {
    if (typeof performance === 'undefined' || typeof performance.getEntriesByType !== 'function') {
        return 'navigate';
    }

    return performance.getEntriesByType('navigation')[0]?.type ?? 'navigate';
}

/**
 * @returns {boolean}
 */
export function isLandingReload() {
    return landingNavigationType() === 'reload';
}

export function disableLandingScrollRestoration() {
    if (typeof window === 'undefined' || !('scrollRestoration' in window.history)) {
        return;
    }

    window.history.scrollRestoration = 'manual';
}

/**
 * Reloading the marketing landing should start at the hero, not restore Journey.
 *
 * @returns {boolean}
 */
export function resetLandingScrollOnReload() {
    if (typeof window === 'undefined' || !isLandingReload()) {
        return false;
    }

    disableLandingScrollRestoration();

    if (window.location.hash !== '') {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }

    window.scrollTo(0, 0);

    return true;
}

/**
 * Scroll so the section top clears the sticky public header.
 *
 * @param {string} href
 */
export function scrollToSection(href) {
    const scrollHref = resolveLandingScrollHref(href);

    if (typeof window === 'undefined') {
        return;
    }

    if (scrollHref === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });

        return;
    }

    const target = document.querySelector(scrollHref);

    if (!(target instanceof HTMLElement)) {
        return;
    }

    const header = document.querySelector('[data-landing-header]');
    const headerHeight =
        header instanceof HTMLElement ? header.getBoundingClientRect().height : 72;
    const gap = 16;
    const top = window.scrollY + target.getBoundingClientRect().top - headerHeight - gap;

    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}
