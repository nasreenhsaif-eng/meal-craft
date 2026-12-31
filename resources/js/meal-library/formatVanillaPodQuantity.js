/** One vanilla pod is stored and calculated as 4 g. Display uses quarter-pod counts. */
export const VANILLA_POD_GRAMS = 4;

const VANILLA_POD_NAMES = new Set([
    'vanilla pod',
    'vanilla pods',
    'vanilla bean',
    'vanilla beans',
    'vanilla bean pod',
    'vanilla bean pods',
]);

const FRACTIONS = ['', '¼', '½', '¾'];

/**
 * @param {unknown} name
 * @returns {boolean}
 */
export function isVanillaPodName(name) {
    const normalized = String(name ?? '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');

    return VANILLA_POD_NAMES.has(normalized);
}

/**
 * @param {unknown} name
 * @param {unknown} grams
 * @returns {{ count: string; plural: boolean } | null}
 */
function vanillaPodCount(name, grams) {
    const value = Number(grams);

    if (!isVanillaPodName(name) || !Number.isFinite(value) || value <= 0) {
        return null;
    }

    const quarters = Math.max(1, Math.round(value / (VANILLA_POD_GRAMS / 4)));
    const whole = Math.floor(quarters / 4);

    return {
        count: `${whole > 0 ? whole : ''}${FRACTIONS[quarters % 4]}`,
        plural: quarters > 4,
    };
}

/**
 * @param {unknown} name
 * @param {unknown} grams
 * @returns {string | null}
 */
export function formatVanillaPodLine(name, grams) {
    const pods = vanillaPodCount(name, grams);

    if (!pods) {
        return null;
    }

    return `${pods.count} vanilla pod${pods.plural ? 's' : ''} (scraped seeds)`;
}

/**
 * @param {unknown} name
 * @param {unknown} grams
 * @returns {string | null}
 */
export function formatVanillaPodShoppingAmount(name, grams) {
    const pods = vanillaPodCount(name, grams);

    if (!pods) {
        return null;
    }

    return `${pods.count} pod${pods.plural ? 's' : ''}`;
}

/**
 * Read a vanilla pod recipe line back into stored grams for shopping lists.
 *
 * @param {string} line
 * @returns {{ name: string; amount: number; unit: string } | null}
 */
export function parseVanillaPodLine(line) {
    const match = String(line ?? '')
        .trim()
        .match(/^(\d*)([¼½¾]?)\s+vanilla pods?\s+\(scraped seeds\)$/iu);

    if (!match) {
        return null;
    }

    const whole = match[1] ? Number(match[1]) : 0;
    const fraction = match[2] ? FRACTIONS.indexOf(match[2]) : 0;
    const quarters = whole * 4 + fraction;

    if (quarters <= 0) {
        return null;
    }

    return { name: 'Vanilla Pods', amount: quarters * (VANILLA_POD_GRAMS / 4), unit: 'g' };
}
