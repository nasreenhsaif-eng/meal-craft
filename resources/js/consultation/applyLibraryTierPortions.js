import { craftLibrarySlotRow } from './craftCalorieTargets.js';

/**
 * @param {Array<{ categories?: Record<string, Array<{ calorieTiers?: unknown[] }>> }>} [days]
 */
export function daysUseLibraryPortions(days) {
    for (const day of days ?? []) {
        for (const categoryKey of ['breakfasts', 'meals']) {
            for (const meal of day?.categories?.[categoryKey] ?? []) {
                if (Array.isArray(meal?.calorieTiers) && meal.calorieTiers.length > 0) {
                    return true;
                }
            }
        }
    }

    return false;
}

/**
 * Swap breakfast/main cards onto the authored library tab for a daily total.
 * Sides/desserts/soup stay one-size. Soup/side may be omitted from the composed day;
 * dessert options stay available even when the tier does not preselect dessert.
 *
 * @param {Array<{ dayNumber?: number; label?: string; categories?: Record<string, object[]> }>} [days]
 * @param {number} planTier
 * @param {string} [craftKey]
 */
export function applyLibraryTierPortions(days, planTier, craftKey = 'full') {
    const row = craftLibrarySlotRow(planTier, craftKey);

    return (days ?? []).map((day) => {
        const categories = { ...(day.categories ?? {}) };

        categories.breakfasts = overlayCategoryMeals(categories.breakfasts, row.breakfast);
        categories.meals = overlayCategoryMeals(categories.meals, row.mainEach);

        if (!row.includeSideSalad) {
            categories.sideSalads = [];
        }

        if (!row.includeSoup) {
            categories.soup = [];
        }

        if (row.breakfast <= 0) {
            categories.breakfasts = [];
        }

        return {
            ...day,
            categories,
            reconciliationWarnings: [],
        };
    });
}

/**
 * @param {object[] | undefined} meals
 * @param {number} tab
 */
function overlayCategoryMeals(meals, tab) {
    if (!Array.isArray(meals)) {
        return [];
    }

    if (tab <= 0) {
        return meals;
    }

    return meals.map((meal) => overlayMealFromTabs(meal, tab));
}

/**
 * Snap a requested tab to an authored calorie value.
 * Exact matches win; otherwise nearest kcal, with ties preferring the lower tab.
 *
 * @param {number} requestedTab
 * @param {number[]} authoredTabs
 * @returns {number | null}
 */
function nearestAuthoredTab(requestedTab, authoredTabs) {
    /** @type {Map<number, number>} */
    const tabs = new Map();

    for (const tab of authoredTabs) {
        const normalized = Number(tab);

        if (Number.isFinite(normalized) && normalized > 0) {
            tabs.set(normalized, normalized);
        }
    }

    if (tabs.size === 0) {
        return null;
    }

    if (tabs.has(requestedTab)) {
        return requestedTab;
    }

    let nearest = null;
    let smallestDistance = null;

    for (const authoredTab of tabs.values()) {
        const distance = Math.abs(authoredTab - requestedTab);

        if (
            nearest === null ||
            distance < smallestDistance ||
            (distance === smallestDistance && authoredTab < nearest)
        ) {
            nearest = authoredTab;
            smallestDistance = distance;
        }
    }

    return nearest;
}

/**
 * @param {object} meal
 * @param {number} tab
 */
function overlayMealFromTabs(meal, tab) {
    const authoredTabs = [];
    /** @type {Map<number, object>} */
    const tiersByTab = new Map();

    for (const row of meal?.calorieTiers ?? []) {
        const authoredTab = Number(row?.calorie_tier);
        const kitchenRows = row?.kitchenIngredientRows;

        if (!Number.isFinite(authoredTab) || authoredTab <= 0 || !Array.isArray(kitchenRows) || kitchenRows.length === 0) {
            continue;
        }

        authoredTabs.push(authoredTab);
        tiersByTab.set(authoredTab, row);
    }

    const resolvedTab = nearestAuthoredTab(Number(tab), authoredTabs);
    const tier = resolvedTab !== null ? tiersByTab.get(resolvedTab) : null;

    if (!tier) {
        return { ...meal, isScaled: false };
    }

    const macros = tier.macros ?? meal.macros;
    const resolvedTierId = Number(tier.library_calorie_tier_id ?? tier.id);
    const hasResolvedTierId = Number.isFinite(resolvedTierId) && resolvedTierId > 0;
    const detailView =
        meal.detailView && typeof meal.detailView === 'object'
            ? {
                  ...meal.detailView,
                  macros,
                  nutrition: tier.nutrition ?? meal.detailView.nutrition,
                  nutritionalData: tier.nutritionalData ?? meal.detailView.nutritionalData,
              }
            : meal.detailView;

    return {
        ...meal,
        macros,
        caloriesNumber: macros?.calories,
        isScaled: false,
        library_calorie_tier: resolvedTab,
        libraryCalorieTier: resolvedTab,
        ...(hasResolvedTierId
            ? {
                  library_calorie_tier_id: resolvedTierId,
                  libraryCalorieTierId: resolvedTierId,
              }
            : {}),
        kitchenIngredientRows: tier.kitchenIngredientRows ?? meal.kitchenIngredientRows,
        detailView,
    };
}
