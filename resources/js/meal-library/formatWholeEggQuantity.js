import { formatVanillaPodLine, formatVanillaPodShoppingAmount } from './formatVanillaPodQuantity.js';

/** One large egg is stored and calculated as 50 g. Display uses counts. */
export const LARGE_EGG_GRAMS = 50;

const COUNT_TOLERANCE = 0.01;

const WHOLE_EGG_DISPLAY_NAMES = new Set([
    'egg',
    'eggs',
    'whole egg',
    'whole eggs',
    'large egg',
    'large eggs',
    'eggs (large)',
    'boiled egg',
    'boiled eggs',
    'poached egg',
    'poached eggs',
    'fried egg',
    'fried eggs',
]);

const WHOLE_EGG_DISPLAY_EXCLUSIONS = ['eggplant', 'egg white', 'egg yolk', 'egg noodle', 'veggie'];

/**
 * @param {unknown} name
 * @returns {string}
 */
export function normalizeIngredientDisplayName(name) {
    return String(name ?? '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
}

/**
 * @param {unknown} name
 * @returns {boolean}
 */
export function isWholeEggIngredientName(name) {
    const normalized = normalizeIngredientDisplayName(name);

    if (normalized === '') {
        return false;
    }

    if (WHOLE_EGG_DISPLAY_EXCLUSIONS.some((exclusion) => normalized.includes(exclusion))) {
        return false;
    }

    return WHOLE_EGG_DISPLAY_NAMES.has(normalized);
}

/**
 * @param {unknown} unit
 * @returns {boolean}
 */
export function isGramUnit(unit) {
    const normalized = String(unit ?? 'g')
        .trim()
        .toLowerCase();

    return normalized === '' || normalized === 'g' || normalized === 'gram' || normalized === 'grams';
}

/**
 * Whole-egg count label, or null when the row should keep its gram display.
 *
 * @param {unknown} name
 * @param {unknown} quantity
 * @param {unknown} [unit]
 * @returns {string | null}
 */
export function formatWholeEggCount(name, quantity, unit = 'g') {
    if (!isWholeEggIngredientName(name) || !isGramUnit(unit)) {
        return null;
    }

    const grams = Number(quantity);

    if (!Number.isFinite(grams) || grams <= 0) {
        return null;
    }

    const count = grams / LARGE_EGG_GRAMS;
    const rounded = Math.round(count);

    if (rounded < 1 || Math.abs(count - rounded) >= COUNT_TOLERANCE) {
        return null;
    }

    return rounded === 1 ? '1 egg' : `${rounded} eggs`;
}

/**
 * Scale a stored gram amount, then format whole eggs as counts.
 *
 * @param {unknown} name
 * @param {unknown} quantity
 * @param {unknown} [unit]
 * @param {unknown} [multiplier]
 * @returns {string | null}
 */
export function formatWholeEggCountForServings(name, quantity, unit = 'g', multiplier = 1) {
    const grams = Number(quantity);
    const scale = Number(multiplier);
    const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;

    if (!Number.isFinite(grams)) {
        return formatWholeEggCount(name, quantity, unit);
    }

    return formatWholeEggCount(name, grams * safeScale, unit);
}

/**
 * Customer-facing ingredient line. Whole eggs become counts; everything else keeps grams.
 *
 * @param {unknown} name
 * @param {unknown} quantity
 * @param {unknown} [unit]
 * @param {{ multiplier?: unknown; gramSuffix?: string; kitchenCueBands?: Array<{ below: number | null; upTo: number; label: string }> }} [options]
 * @returns {string}
 */
export function formatIngredientQuantityLine(name, quantity, unit = 'g', options = {}) {
    const trimmedName = String(name ?? '').trim();
    const multiplier = options.multiplier ?? 1;
    const eggLine = formatWholeEggCountForServings(trimmedName, quantity, unit, multiplier);

    if (eggLine) {
        return eggLine;
    }

    const grams = Number(quantity);
    const scale = Number(multiplier);
    const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
    const scaled = Number.isFinite(grams) ? grams * safeScale : NaN;

    if (!Number.isFinite(scaled) || scaled <= 0) {
        return trimmedName;
    }

    const formatted = Math.round(scaled * 100) / 100;
    const suffix = options.gramSuffix ?? 'g';
    const unitLabel = String(unit ?? 'g').trim() || 'g';

    if (isGramUnit(unitLabel)) {
        const vanillaPodLine = formatVanillaPodLine(trimmedName, scaled);

        if (vanillaPodLine) {
            return vanillaPodLine;
        }

        const cueBand = (Array.isArray(options.kitchenCueBands) ? options.kitchenCueBands : []).find((band) =>
            band?.below != null ? scaled < Number(band.below) : scaled <= Number(band?.upTo),
        );

        if (cueBand?.label) {
            return `${cueBand.label} ${trimmedName}`;
        }

        return `${formatted}${suffix} ${trimmedName}`.trim();
    }

    return `${formatted} ${unitLabel} ${trimmedName}`.trim();
}

/**
 * Shopping-list amount column: "2 eggs" or the existing gram/unit label.
 *
 * @param {unknown} name
 * @param {unknown} amount
 * @param {unknown} unit
 * @param {string} fallbackLabel
 * @returns {string}
 */
export function formatShoppingEggAmount(name, amount, unit, fallbackLabel) {
    const vanillaPodAmount = isGramUnit(unit) ? formatVanillaPodShoppingAmount(name, amount) : null;

    return formatWholeEggCount(name, amount, unit) ?? vanillaPodAmount ?? fallbackLabel;
}
