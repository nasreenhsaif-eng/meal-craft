import { resolveMealCategoryBadgeProps } from '../../meal-library/mealCategoryBadge.ts';

export const ALL_MEAL_TYPES = 'all';

/** @type {ReadonlyArray<{ id: string, label: string }>} */
export const MEAL_TYPE_FILTER_OPTIONS = Object.freeze([
    { id: ALL_MEAL_TYPES, label: 'All types' },
    { id: 'Breakfast', label: 'Breakfast' },
    { id: 'Chia Pudding', label: 'Chia Pudding' },
    { id: 'Meal', label: 'Meal' },
    { id: 'chicken', label: 'Chicken meals' },
    { id: 'fish', label: 'Fish meals' },
    { id: 'beef', label: 'Beef' },
    { id: 'vegan', label: 'Vegan' },
    { id: 'Side Salad', label: 'Side Salad' },
    { id: 'Soup', label: 'Soup' },
    { id: 'Dessert', label: 'Dessert' },
]);

const BADGE_VARIANT_LABELS = Object.freeze({
    breakfast: 'Breakfast',
    meal: 'Meal',
    soup: 'Soup',
    sideSalad: 'Side Salad',
    dessert: 'Dessert',
});

/**
 * @param {object} meal
 * @returns {string}
 */
function mealTitle(meal) {
    return String(meal?.title ?? meal?.name ?? '').trim();
}

/**
 * @param {object} meal
 * @returns {string}
 */
function mealCategory(meal) {
    return String(meal?.category ?? meal?.mealType ?? meal?.meal_type ?? '').trim();
}

/**
 * @param {object} meal
 * @returns {string}
 */
function mealBrowseTab(meal) {
    return String(meal?.browseTab ?? '').trim();
}

/**
 * @param {object} meal
 * @returns {string}
 */
function mealProteinFamily(meal) {
    return String(meal?.proteinFamily ?? meal?.protein_family ?? '').trim().toLowerCase();
}

/**
 * Display label used by the card category badge.
 *
 * @param {object} meal
 * @returns {string}
 */
export function mealTypeBadgeLabel(meal) {
    const raw = mealCategory(meal);
    const props = resolveMealCategoryBadgeProps(raw);

    return props.label ?? BADGE_VARIANT_LABELS[props.variant] ?? 'Meal';
}

/**
 * @param {object} meal
 * @returns {boolean}
 */
export function mealIsChiaPudding(meal) {
    const category = mealCategory(meal).toLowerCase();
    const browseTab = mealBrowseTab(meal);

    return (
        category === 'chia pudding' ||
        browseTab === 'chia_pudding' ||
        mealTitle(meal).toLowerCase().includes('chia')
    );
}

/**
 * @param {object} meal
 * @returns {boolean}
 */
export function mealIsVegan(meal) {
    if (meal?.isVegan === true || meal?.is_vegan === true) {
        return true;
    }

    if (mealBrowseTab(meal) === 'vegan') {
        return true;
    }

    const tags = meal?.diet_tags ?? meal?.dietTags ?? [];
    if (!Array.isArray(tags)) {
        return false;
    }

    return tags.some((tag) => String(tag).trim().toLowerCase() === 'vegan');
}

/**
 * @param {object} meal
 * @param {string} protocolId
 * @returns {boolean}
 */
export function mealMatchesProtocol(meal, protocolId) {
    if (protocolId === 'all') {
        return true;
    }

    return (
        Array.isArray(meal?.meal_plan_tags) &&
        meal.meal_plan_tags.some((tag) => String(tag).toLowerCase() === protocolId)
    );
}

/**
 * Independent meal-type predicates. A meal may match more than one option.
 *
 * @param {object} meal
 * @param {string} mealTypeId
 * @returns {boolean}
 */
export function mealMatchesType(meal, mealTypeId) {
    if (mealTypeId === ALL_MEAL_TYPES) {
        return true;
    }

    const category = mealCategory(meal);
    const browseTab = mealBrowseTab(meal);
    const family = mealProteinFamily(meal);

    switch (mealTypeId) {
        case 'Breakfast':
            return category === 'Breakfast' || browseTab === 'breakfast';
        case 'Chia Pudding':
            return mealIsChiaPudding(meal);
        case 'Meal':
            return category === 'Meal' || category === 'Main Salad';
        case 'chicken':
            return browseTab === 'chicken' || (family === 'chicken' && browseTab !== 'liver');
        case 'fish':
            return browseTab === 'salmon' || family === 'fish';
        case 'beef':
            return browseTab === 'beef' || family === 'beef';
        case 'vegan':
            return mealIsVegan(meal);
        case 'Side Salad':
            return category === 'Side Salad' || browseTab === 'side_salad';
        case 'Soup':
            return category === 'Soup' || browseTab === 'soup';
        case 'Dessert':
            return category === 'Dessert' || browseTab === 'dessert';
        default:
            return mealTypeBadgeLabel(meal) === mealTypeId;
    }
}

/**
 * @param {object[]} meals
 * @param {string} protocolId
 * @returns {object[]}
 */
export function mealsForProtocol(meals, protocolId) {
    if (!Array.isArray(meals)) {
        return [];
    }

    return meals.filter((meal) => mealMatchesProtocol(meal, protocolId));
}

/**
 * Live meal-type counts for the currently selected protocol pill.
 * Each option uses its own predicate so overlapping meals count in every matching bucket.
 *
 * @param {object[]} meals
 * @param {string} protocolId
 * @returns {Record<string, number>}
 */
export function mealTypeCountsForProtocol(meals, protocolId) {
    const protocolMeals = mealsForProtocol(meals, protocolId);
    /** @type {Record<string, number>} */
    const counts = {};

    for (const option of MEAL_TYPE_FILTER_OPTIONS) {
        counts[option.id] =
            option.id === ALL_MEAL_TYPES
                ? protocolMeals.length
                : protocolMeals.filter((meal) => mealMatchesType(meal, option.id)).length;
    }

    return counts;
}

/**
 * @param {object[]} meals
 * @param {string} protocolId
 * @param {string} mealTypeId
 * @returns {object[]}
 */
export function filterMealsByProtocolAndType(meals, protocolId, mealTypeId) {
    return mealsForProtocol(meals, protocolId).filter((meal) => mealMatchesType(meal, mealTypeId));
}
