import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Button from '../Atoms/Button.jsx';
import SquareCheckbox from '../Atoms/Icons/SquareCheckbox.jsx';
import StackedDeckCarousel from '../MealCard/StackedDeckCarousel.jsx';
import CustomerMealCard from '../CustomerMealCard.jsx';
import ProtocolMealOptionsScreen from './ProtocolMealOptionsScreen.jsx';
import {
    FIXED_CHOICE_CATEGORY_KEYS,
    FIXED_CHOICE_MAX_COUNT,
    FIXED_CHOICE_MIN_COUNT,
    FIXED_CHOICE_REQUIRED_COUNT,
    FIXED_CHOICE_SECTIONS,
    FIXED_CHOICE_TOGGLE_OPTIONS,
    applyFixedChoiceToggle,
    countFixedChoiceSelections,
    isFixedChoiceComplete,
} from '../../consultation/fixedChoiceSelection.js';
import {
    macroCaloriePercentsFromGrams,
    macroSplitPercentagesFromPlan,
} from '../../consultation/craftCalorieTargets.js';
import { sumConsultationMealCardMacros } from '../../consultation/balanceMainMealProtein.ts';
import { isBalancedAntiInflammatoryProtocol } from '../Molecules/Onboarding/dietProtocolUtils.js';

export {
    FIXED_CHOICE_CATEGORY_KEYS,
    FIXED_CHOICE_MAX_COUNT,
    FIXED_CHOICE_MIN_COUNT,
    FIXED_CHOICE_REQUIRED_COUNT,
    FIXED_CHOICE_SECTIONS,
    FIXED_CHOICE_TOGGLE_OPTIONS,
    applyFixedChoiceToggle,
    countFixedChoiceSelections,
    isFixedChoiceComplete,
} from '../../consultation/fixedChoiceSelection.js';

/** @typedef {{ id: string; mealType?: string; category?: string; caloriesNumber?: number }} ConsultationMeal */

/** @typedef {'breakfasts' | 'meals' | 'sideSalads' | 'desserts' | 'soup'} SelectionCategoryKey */

/** Required categories for Full Craft NEXT (breakfast is auto-assigned; pick 1–2 fixed slots separate). */
export const FULL_CRAFT_REQUIRED_SELECTION_KEYS = Object.freeze(
    /** @type {const} */ (['meals']),
);

/** Auto-assigned from the weekly rotation — not shown as a customer pick step. */
export const AUTO_ASSIGNED_SELECTION_KEYS = Object.freeze(
    /** @type {const} */ (['breakfasts']),
);

/**
 * Match consultation meals to a category label used in fixtures (`mealType` / `category`).
 *
 * @param {ConsultationMeal} meal
 * @param {string} mealTypeLabel
 */
export function mealMatchesConsultationCategory(meal, mealTypeLabel) {
    const mt = meal.mealType ?? '';
    const cat = meal.category ?? '';
    if (mt === mealTypeLabel || cat === mealTypeLabel) {
        return true;
    }
    const normalized = mealTypeLabel.trim().toLowerCase();
    if (mt.toLowerCase() === normalized || cat.toLowerCase() === normalized) {
        return true;
    }
    if (normalized === 'side salad' || normalized === 'side salads') {
        return mt === 'Side salad' || cat === 'Side salad';
    }

    return false;
}

/**
 * @param {ConsultationMeal[]} source
 * @param {string} mealTypeLabel
 */
export function filterMealsByCategory(source, mealTypeLabel) {
    return source.filter((m) => mealMatchesConsultationCategory(m, mealTypeLabel));
}

/**
 * Demo fallback when no production schedule is loaded.
 *
 * @param {ConsultationMeal[]} source
 */
export function soupOfTheDayMeals(source) {
    const soups = filterMealsByCategory(source, 'Soup');

    const preferredNames = ['Bone Broth Cup'];
    const preferred = preferredNames
        .map((name) => soups.find((meal) => meal.title === name))
        .filter(Boolean);

    const rotating = soups.filter((meal) => meal.title !== 'Bone Broth Cup');

    if (preferred.length > 0 && rotating.length > 0) {
        return [rotating[0], ...preferred];
    }

    return soups.length > 0 ? soups.slice(0, 2) : [];
}

/** Max cards shown per category deck in consultation (matches weekly main carousel: 6 mains). */
export const CONSULTATION_DECK_OPTION_LIMITS = Object.freeze({
    breakfast: 2,
    meal: 6,
    sidesalad: 2,
    dessert: 2,
    soup: 2,
});

/**
 * Keep a side deck at `limit` cards without hiding an active selection that sits past the cap.
 *
 * @param {ConsultationMeal[]} cards
 * @param {Array<string|number>} [selectedIds]
 * @param {number} [limit]
 * @returns {ConsultationMeal[]}
 */
export function capDeckPreservingSelection(cards, selectedIds = [], limit = 2) {
    const deck = [...(cards ?? [])];
    const selected = new Set(
        (selectedIds ?? []).map((id) => normalizeConsultationMealId(id)).filter((id) => id !== ''),
    );

    if (deck.length <= limit) {
        return deck;
    }

    for (const selectedId of selected) {
        const alreadyVisible = deck
            .slice(0, limit)
            .some((meal) => normalizeConsultationMealId(meal?.id) === selectedId);

        if (alreadyVisible) {
            continue;
        }

        const selectedIndex = deck.findIndex((meal) => normalizeConsultationMealId(meal?.id) === selectedId);

        if (selectedIndex < 0) {
            continue;
        }

        let replaceIndex = -1;

        for (let index = limit - 1; index >= 0; index -= 1) {
            const id = normalizeConsultationMealId(deck[index]?.id);

            if (!selected.has(id)) {
                replaceIndex = index;
                break;
            }
        }

        if (replaceIndex < 0) {
            continue;
        }

        const displaced = deck[replaceIndex];
        deck[replaceIndex] = deck[selectedIndex];
        deck[selectedIndex] = displaced;
    }

    return deck.slice(0, limit);
}

/**
 * Prefer scheduled/assigned cards first, then fill from the catalog up to the deck limit.
 *
 * @param {ConsultationMeal[]} preferred
 * @param {ConsultationMeal[]} filler
 * @param {number} limit
 * @returns {ConsultationMeal[]}
 */
export function padConsultationDeckOptions(preferred, filler, limit) {
    /** @type {ConsultationMeal[]} */
    const deck = [];
    const seen = new Set();

    for (const list of [preferred, filler]) {
        for (const meal of list ?? []) {
            const id = normalizeConsultationMealId(meal?.id);
            if (id === '' || seen.has(id)) {
                continue;
            }

            seen.add(id);
            deck.push(meal);

            if (deck.length >= limit) {
                return deck;
            }
        }
    }

    return deck;
}

/**
 * @param {unknown} id
 */
export function normalizeConsultationMealId(id) {
    if (id === null || id === undefined) {
        return '';
    }

    return String(id);
}

/**
 * Resolve selected meals in selection order, looking in the slot deck first, then every on-screen deck.
 *
 * @param {Array<string|number>} selectedIds
 * @param {ConsultationMeal[]} [categoryCards]
 * @param {Partial<Record<string, ConsultationMeal[]>> | null | undefined} [allDecks]
 * @returns {ConsultationMeal[]}
 */
export function selectedMealsForSlotFromDecks(selectedIds, categoryCards = [], allDecks = null) {
    /** @type {Map<string, ConsultationMeal>} */
    const byId = new Map();

    for (const meal of categoryCards ?? []) {
        const id = normalizeConsultationMealId(meal?.id);
        if (id !== '') {
            byId.set(id, meal);
        }
    }

    for (const cards of Object.values(allDecks ?? {})) {
        for (const meal of cards ?? []) {
            const id = normalizeConsultationMealId(meal?.id);
            if (id !== '' && !byId.has(id)) {
                byId.set(id, meal);
            }
        }
    }

    /** @type {ConsultationMeal[]} */
    const selected = [];
    const seen = new Set();

    for (const rawId of selectedIds ?? []) {
        const id = normalizeConsultationMealId(rawId);
        if (id === '' || seen.has(id)) {
            continue;
        }

        const meal = byId.get(id);
        if (!meal) {
            continue;
        }

        seen.add(id);
        selected.push(meal);
    }

    return selected;
}

/**
 * Card arrays shown in weekly category carousels (same objects MacroGrid reads).
 *
 * @param {{
 *   meals?: ConsultationMeal[];
 *   assignedMealsByCategory?: Partial<Record<SelectionCategoryKey, ConsultationMeal[]>> | null;
 *   scheduledSoupMeals?: ConsultationMeal[];
 *   soupCatalogMeals?: ConsultationMeal[];
 *   dietProtocol?: string | null;
 *   includeBreakfast?: boolean;
 *   selectedIdsByCategory?: Partial<Record<SelectionCategoryKey, Array<string|number>>> | null;
 * }} options
 * @returns {Record<SelectionCategoryKey, ConsultationMeal[]>}
 */
export function buildWeeklyConsultationDisplayDecks({
    meals = [],
    assignedMealsByCategory = null,
    scheduledSoupMeals = [],
    soupCatalogMeals = [],
    dietProtocol = null,
    includeBreakfast = true,
    selectedIdsByCategory = null,
} = {}) {
    /** @type {Record<SelectionCategoryKey, ConsultationMeal[]>} */
    const decks = {
        breakfasts: [],
        meals: [],
        sideSalads: [],
        desserts: [],
        soup: [],
    };

    const catalogMains = filterMealsByCategory(meals ?? [], 'Meal');

    if (includeBreakfast) {
        const catalogBreakfasts = filterMealsByCategory(meals ?? [], 'Breakfast').filter(
            (meal) => typeof meal.savoryEggCount === 'number' && meal.savoryEggCount > 0,
        );
        decks.breakfasts = padConsultationDeckOptions(
            assignedMealsByCategory?.breakfasts ?? [],
            catalogBreakfasts,
            CONSULTATION_DECK_OPTION_LIMITS.breakfast,
        );
    }

    decks.meals = padConsultationDeckOptions(
        assignedMealsByCategory?.meals ?? [],
        catalogMains,
        CONSULTATION_DECK_OPTION_LIMITS.meal,
    );

    const catalogSource = (soupCatalogMeals.length > 0 ? soupCatalogMeals : meals) ?? [];
    decks.desserts = consultationDessertDeckForDay(catalogSource, assignedMealsByCategory?.desserts ?? [], {
        preferBakedDesserts: isBalancedAntiInflammatoryProtocol(dietProtocol),
        selectedIds: selectedIdsByCategory?.desserts ?? [],
    });
    decks.sideSalads = consultationSideSaladDeckForDay(
        meals ?? [],
        assignedMealsByCategory?.sideSalads ?? [],
        selectedIdsByCategory?.sideSalads ?? [],
    );

    const assignedSoups = assignedMealsByCategory?.soup ?? [];
    const soupDeck =
        assignedSoups.length > 0
            ? assignedSoups
            : scheduledSoupMeals.length > 0
              ? scheduledSoupMeals
              : soupOfTheDayMeals(catalogSource);
    decks.soup = capDeckPreservingSelection(
        soupDeck,
        selectedIdsByCategory?.soup ?? [],
        CONSULTATION_DECK_OPTION_LIMITS.soup,
    );

    return decks;
}

/**
 * Selected meal cards in on-screen deck order (breakfast → meals → sides → dessert → soup).
 * Only cards that appear in `displayDecks` are returned — same objects the carousels render.
 *
 * @param {Partial<Record<SelectionCategoryKey, string[]>> | null | undefined} categorySelections
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>>} displayDecks
 * @returns {ConsultationMeal[]}
 */
export function selectedMealsFromDisplayDecks(categorySelections, displayDecks) {
    /** @type {Map<string, ConsultationMeal>} */
    const byId = new Map();

    // Prefer earlier deck slots (breakfast → meals → sides → dessert → soup). First write wins
    // so a later catalog duplicate cannot replace an on-screen scheduled card.
    for (const key of ['breakfasts', 'meals', 'sideSalads', 'desserts', 'soup']) {
        for (const meal of displayDecks?.[key] ?? []) {
            const id = normalizeConsultationMealId(meal?.id);
            if (id !== '' && !byId.has(id)) {
                byId.set(id, meal);
            }
        }
    }

    for (const [bucket, cards] of Object.entries(displayDecks ?? {})) {
        if (['breakfasts', 'meals', 'sideSalads', 'desserts', 'soup'].includes(bucket)) {
            continue;
        }

        for (const meal of cards ?? []) {
            const id = normalizeConsultationMealId(meal?.id);
            if (id !== '' && !byId.has(id)) {
                byId.set(id, meal);
            }
        }
    }

    const selections = categorySelections ?? {};
    /** @type {ConsultationMeal[]} */
    const selectedCards = [];
    const seen = new Set();

    for (const id of [
        ...(selections.breakfasts ?? []),
        ...(selections.meals ?? []),
        ...(selections.sideSalads ?? []),
        ...(selections.desserts ?? []),
        ...(selections.soup ?? []),
    ]) {
        const key = normalizeConsultationMealId(id);
        if (key === '' || seen.has(key)) {
            continue;
        }

        const meal = byId.get(key);
        if (!meal) {
            continue;
        }

        seen.add(key);
        selectedCards.push(meal);
    }

    return selectedCards;
}

/**
 * Footer totals from selected ids resolved against the decks currently on screen.
 *
 * @param {Partial<Record<SelectionCategoryKey, string[]>> | null | undefined} categorySelections
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>>} displayDecks
 */
export function sumSelectedMacrosFromDisplayDecks(categorySelections, displayDecks) {
    return sumConsultationMealCardMacros(selectedMealsFromDisplayDecks(categorySelections, displayDecks));
}

const CONSULTATION_SLOT_MEAL_TYPE_LABELS = Object.freeze({
    breakfast: 'Breakfast',
    meal: 'Meal',
    sidesalad: 'Side salad',
    dessert: 'Dessert',
    soup: 'Soup',
});

/**
 * Consultation decks always show a fixed number of options per slot — never the full library.
 *
 * @param {ConsultationMeal[]} source
 * @param {'breakfast' | 'meal' | 'sidesalad' | 'dessert' | 'soup'} slotKey
 */
export function consultationDeckOptionsForSlotKey(source, slotKey) {
    const mealTypeLabel = CONSULTATION_SLOT_MEAL_TYPE_LABELS[slotKey];
    if (!mealTypeLabel) {
        return [];
    }

    const filtered = source.filter((meal) => {
        if (meal.mealType !== mealTypeLabel) {
            return false;
        }

        if (slotKey === 'breakfast') {
            return typeof meal.savoryEggCount === 'number' && meal.savoryEggCount > 0;
        }

        return true;
    });
    const limit = CONSULTATION_DECK_OPTION_LIMITS[slotKey];

    return limit !== undefined ? filtered.slice(0, limit) : filtered;
}

/**
 * @param {ConsultationMeal} meal
 */
export function isChiaDessertMeal(meal) {
    const title = String(meal.title ?? '');

    return title.includes('Chia');
}

/**
 * @param {ConsultationMeal} meal
 */
export function isGreekYogurtChiaDessertMeal(meal) {
    const title = String(meal.title ?? '');

    return isChiaDessertMeal(meal) && title.includes('Greek Yogurt');
}

/**
 * @param {ConsultationMeal} meal
 */
export function isBakedDessertMeal(meal) {
    const title = String(meal.title ?? '');

    if (title.includes('Chia') || title.includes('Fruit Salad')) {
        return false;
    }

    return ['Brownie', 'Muffin', 'Cake', 'Bar', 'Balls'].some((hint) => title.includes(hint));
}

/**
 * Dessert deck: today's rotated dessert (from schedule) first, then fill from the catalog.
 * Always capped at 2 options. TBD Weekly Protocol (`preferBakedDesserts`) keeps chia off the dessert deck
 * unless that chia plate is the customer's active selection.
 *
 * @param {ConsultationMeal[]} source
 * @param {ConsultationMeal[]} [scheduledDesserts]
 * @param {{ preferBakedDesserts?: boolean, selectedIds?: Array<string|number> }} [options]
 */
export function consultationDessertDeckForDay(source, scheduledDesserts = [], options = {}) {
    const { preferBakedDesserts = false, selectedIds = [] } = options;
    const limit = CONSULTATION_DECK_OPTION_LIMITS.dessert;
    const selected = new Set(
        (selectedIds ?? []).map((id) => normalizeConsultationMealId(id)).filter((id) => id !== ''),
    );
    /** @type {ConsultationMeal[]} */
    const deck = [];
    const seen = new Set();
    let hasChia = false;
    let hasBaked = false;

    for (const meal of scheduledDesserts) {
        const id = normalizeConsultationMealId(meal?.id);
        if (id === '' || seen.has(id)) {
            continue;
        }

        // Chia moved to breakfast on TBD Weekly Protocol — never surface it as a dessert option.
        if (preferBakedDesserts && isChiaDessertMeal(meal) && !selected.has(id)) {
            continue;
        }

        seen.add(id);
        deck.push(meal);

        if (isChiaDessertMeal(meal)) {
            hasChia = true;
        }

        if (isBakedDessertMeal(meal)) {
            hasBaked = true;
        }
    }

    const catalogDesserts = source.filter((meal) => meal.mealType === 'Dessert');

    if (!preferBakedDesserts && !hasChia) {
        const greekYogurtChia = catalogDesserts.find((meal) => {
            const id = normalizeConsultationMealId(meal?.id);

            return id !== '' && !seen.has(id) && isGreekYogurtChiaDessertMeal(meal);
        });

        if (greekYogurtChia) {
            seen.add(normalizeConsultationMealId(greekYogurtChia.id));
            deck.push(greekYogurtChia);
            hasChia = true;
        }
    }

    for (const meal of catalogDesserts) {
        const id = normalizeConsultationMealId(meal?.id);
        if (id === '' || seen.has(id)) {
            continue;
        }

        if (isChiaDessertMeal(meal)) {
            if ((preferBakedDesserts && !selected.has(id)) || hasChia) {
                continue;
            }

            if (!isGreekYogurtChiaDessertMeal(meal) && !selected.has(id)) {
                continue;
            }
        }

        seen.add(id);
        deck.push(meal);
    }

    return capDeckPreservingSelection(deck, selectedIds, limit);
}

/**
 * Side salad deck: today's scheduled rotation first, then fill to the slot limit from the catalog.
 *
 * @param {ConsultationMeal[]} source
 * @param {ConsultationMeal[]} [scheduledSideSalads]
 * @param {Array<string|number>} [selectedIds]
 */
export function consultationSideSaladDeckForDay(source, scheduledSideSalads = [], selectedIds = []) {
    const limit = CONSULTATION_DECK_OPTION_LIMITS.sidesalad;
    /** @type {ConsultationMeal[]} */
    const deck = [];
    const seen = new Set();

    for (const meal of scheduledSideSalads) {
        const id = normalizeConsultationMealId(meal?.id);
        if (id === '' || seen.has(id)) {
            continue;
        }

        seen.add(id);
        deck.push(meal);
    }

    for (const meal of source.filter((entry) => mealMatchesConsultationCategory(entry, 'Side salad'))) {
        const id = normalizeConsultationMealId(meal?.id);
        if (id === '' || seen.has(id)) {
            continue;
        }

        seen.add(id);
        deck.push(meal);
    }

    return capDeckPreservingSelection(deck, selectedIds, limit);
}

/**
 * Consultation UI only ever surfaces capped deck options — same shape as the original MOCK_MEALS fixture.
 *
 * @param {ConsultationMeal[]} source
 */
export function buildConsultationDeckCatalog(source) {
    /** @type {ConsultationMeal[]} */
    const catalog = [];
    const seen = new Set();

    for (const slotKey of /** @type {const} */ (['breakfast', 'meal', 'sidesalad', 'dessert'])) {
        for (const meal of consultationDeckOptionsForSlotKey(source, slotKey)) {
            if (!seen.has(meal.id)) {
                seen.add(meal.id);
                catalog.push(meal);
            }
        }
    }

    return catalog;
}

/**
 * Apply add/remove/FIFO-swap rules for a deck category selection.
 * At capacity, selecting a new meal drops the oldest selection first.
 *
 * @param {string[]} existingIds
 * @param {string} mealId
 * @param {number} max
 * @returns {string[]}
 */
export function applyDeckSelectionToggle(existingIds, mealId, max) {
    const normalizedId = normalizeConsultationMealId(mealId);
    const existing = (existingIds ?? []).map((id) => normalizeConsultationMealId(id));
    const isOn = existing.includes(normalizedId);

    if (isOn) {
        return existing.filter((id) => id !== normalizedId);
    }

    if (existing.length < max) {
        return [...existing, normalizedId];
    }

    if (max <= 1) {
        return [normalizedId];
    }

    return [...existing.slice(1), normalizedId];
}

/**
 * @param {number} maxSelected
 * @deprecated FIFO swap replaces the deselect-first warning; kept for callers/tests.
 */
export function selectionLimitWarningMessage(maxSelected) {
    if (maxSelected <= 1) {
        return '';
    }

    const slotLabel = maxSelected === 2 ? '2 meals' : `${maxSelected} options`;

    return `You can only select ${slotLabel}. Choosing another meal replaces your earliest pick.`;
}

/** Default slot caps for Full Craft (pick 1–2 of side / dessert / soup). */
export const DEFAULT_FULL_CRAFT_MAX_SELECTIONS = Object.freeze({
    breakfasts: 1,
    meals: 2,
    sideSalads: 1,
    desserts: 1,
    soup: 1,
});

export const FULL_CRAFT_CATEGORY_SECTIONS = Object.freeze([
    {
        selectionKey: 'breakfasts',
        deckSuffix: 'breakfast',
        header: 'Your Breakfast',
        mealTypeLabel: 'Breakfast',
        defaultMax: 1,
    },
    {
        selectionKey: 'meals',
        deckSuffix: 'meal',
        header: 'Choose Your Meals of the Day',
        mealTypeLabel: 'Meal',
        defaultMax: 2,
    },
    {
        selectionKey: 'sideSalads',
        deckSuffix: 'sidesalad',
        header: 'Side Salads',
        mealTypeLabel: 'Side salad',
        defaultMax: 1,
    },
    {
        selectionKey: 'desserts',
        deckSuffix: 'dessert',
        header: 'Desserts',
        mealTypeLabel: 'Dessert',
        defaultMax: 1,
    },
    {
        selectionKey: 'soup',
        deckSuffix: 'soup',
        header: 'Soups for this day',
        mealTypeLabel: 'Soup',
        defaultMax: 1,
        soupOptional: true,
    },
]);

/** @typedef {{ calories: number; protein: number; carbs: number; fat: number }} MacroTotals */

/** @param {number | string | null | undefined} raw */
export function parseConsultationMacroValue(raw) {
    if (typeof raw === 'number') {
        return Number.isFinite(raw) ? raw : 0;
    }

    if (typeof raw === 'string') {
        const parsed = Number.parseFloat(raw.replace(/[^\d.-]/g, ''));

        return Number.isFinite(parsed) ? parsed : 0;
    }

    return 0;
}

/** Category rows for plan / admin day macro breakdown. */
export const PLAN_MACRO_CATEGORY_ROWS = Object.freeze([
    { key: 'breakfasts', label: 'Breakfast', optional: false },
    { key: 'meals', label: 'Meals chosen', optional: false },
    { key: 'sideSalads', label: 'Side salad', optional: true },
    { key: 'desserts', label: 'Desserts', optional: true },
    { key: 'soup', label: 'Soup', optional: true },
]);

/**
 * Sum deck card macros for assigned / selected meals in one category.
 *
 * @param {ConsultationMeal[]} meals
 * @returns {MacroTotals}
 */
export function sumMealCardMacros(meals) {
    return (meals ?? []).reduce(
        (acc, meal) => {
            const macros = meal?.macros ?? {};

            return {
                calories: acc.calories + parseConsultationMacroValue(macros.calories),
                protein: acc.protein + parseConsultationMacroValue(macros.protein),
                carbs: acc.carbs + parseConsultationMacroValue(macros.carbs),
                fat: acc.fat + parseConsultationMacroValue(macros.fat),
            };
        },
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );
}

/**
 * Build per-category macro segments for a day's assigned meals.
 * Main meals are listed individually as Meal 1 / Meal 2 (not one summed "Meals chosen" row).
 *
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>> | null | undefined} categories
 * @returns {Array<{ key: string; label: string; optional: boolean; itemCount: number; totals: MacroTotals }>}
 */
export function buildCategoryMacroBreakdown(categories) {
    /** @type {Array<{ key: string; label: string; optional: boolean; itemCount: number; totals: MacroTotals }>} */
    const rows = [];

    for (const row of PLAN_MACRO_CATEGORY_ROWS) {
        const items = categories?.[row.key] ?? [];
        if (row.optional && items.length === 0) {
            continue;
        }

        if (row.key === 'meals') {
            items.forEach((meal, index) => {
                rows.push({
                    key: `meals:${index}`,
                    label: `Meal ${index + 1}`,
                    optional: row.optional,
                    itemCount: 1,
                    totals: sumMealCardMacros([meal]),
                });
            });
            continue;
        }

        rows.push({
            key: row.key,
            label: row.label,
            optional: row.optional,
            itemCount: items.length,
            totals: sumMealCardMacros(items),
        });
    }

    return rows;
}

/**
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>> | null | undefined} categories
 */
export function hasSoupChoiceForDay(categories) {
    return (categories?.soup ?? []).length > 0;
}

/**
 * Sum macros for a day's categories, omitting soup when none assigned.
 *
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>> | null | undefined} categories
 * @returns {MacroTotals}
 */
export function sumActiveDayMacros(categories) {
    if (!categories) {
        return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    }

    const keys = /** @type {SelectionCategoryKey[]} */ ([
        'breakfasts',
        'meals',
        'sideSalads',
        'desserts',
        ...(hasSoupChoiceForDay(categories) ? ['soup'] : []),
    ]);

    return sumMealCardMacros(keys.flatMap((key) => categories[key] ?? []));
}

const PLAN_MACRO_CELL_META = Object.freeze([
    { key: 'calories', label: 'Calories', shortLabel: 'Cal', color: '#5A6B44' },
    { key: 'protein', label: 'Protein', shortLabel: 'Pro', color: '#916A00' },
    { key: 'carbs', label: 'Carbs', shortLabel: 'Carb', color: '#8F55A8' },
    { key: 'fat', label: 'Fat', shortLabel: 'Fat', color: '#2F4C9B' },
]);

const PLAN_MACRO_TABLE_GRID =
    'grid w-full min-w-0 grid-cols-[minmax(5.25rem,1.2fr)_repeat(4,minmax(2.75rem,1fr))] items-center gap-x-2 gap-y-2 sm:grid-cols-[minmax(6.5rem,1.15fr)_repeat(4,minmax(3.25rem,1fr))] sm:gap-x-3';

/** @param {'calories' | 'protein' | 'carbs' | 'fat'} key @param {number | string | null | undefined} raw */
function formatPlanMacroValue(key, raw) {
    const n = Number(raw ?? 0);
    if (!Number.isFinite(n)) {
        return '0';
    }

    // Calories and gram macros: whole numbers only (no fractional display noise).
    return String(Math.round(n));
}

/**
 * Column headers only — short labels so Cal/Pro/Carb/Fat stay readable in phone frames.
 */
function PlanMacroTableHeader() {
    return (
        <>
            <div aria-hidden="true" />
            {PLAN_MACRO_CELL_META.map((cell) => (
                <p
                    key={cell.key}
                    className="min-w-0 text-center font-montserrat text-[9px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] sm:tracking-[0.12em]"
                    style={{ color: cell.color }}
                    title={cell.label}
                >
                    {cell.shortLabel}
                </p>
            ))}
        </>
    );
}

/**
 * Four aligned macro value cells — no per-row labels (master header supplies column names).
 *
 * @param {object} props
 * @param {MacroTotals} props.macros
 * @param {{ protein?: number; carbs?: number; fat?: number } | null} [props.macroPercents]
 * @param {string} [props.cellClassName]
 * @param {string} [props.lastCellClassName]
 */
function PlanMacroValueCells({
    macros,
    macroPercents = null,
    cellClassName = '',
    lastCellClassName = '',
    highlightKeys = [],
    muted = false,
}) {
    return (
        <>
            {PLAN_MACRO_CELL_META.map((cell, index) => {
                const highlighted = !muted && highlightKeys.includes(cell.key);
                const percent =
                    cell.key !== 'calories' && macroPercents ? macroPercents[cell.key] : null;

                return (
                    <div
                        key={cell.key}
                        className={[
                            'min-w-0 px-1 text-center sm:px-1.5',
                            cellClassName,
                            index === PLAN_MACRO_CELL_META.length - 1 ? lastCellClassName : '',
                        ]
                            .join(' ')
                            .trim()}
                    >
                        <p
                            className={[
                                'whitespace-nowrap text-sm font-bold tabular-nums leading-tight sm:text-[15px] sm:leading-none',
                                muted ? 'font-semibold text-[#9CA3AF]' : '',
                                highlighted ? 'text-amber-800' : '',
                            ]
                                .join(' ')
                                .trim()}
                            style={highlighted || muted ? undefined : { color: cell.color }}
                        >
                            {formatPlanMacroValue(cell.key, macros?.[cell.key])}
                        </p>
                        {percent !== null && percent !== undefined ? (
                            <p
                                className={[
                                    'mt-0.5 whitespace-nowrap font-montserrat text-[10px] font-semibold tabular-nums leading-none tracking-tight',
                                    muted ? 'text-[#C4C9D1]' : 'text-[#9CA3AF]',
                                ]
                                    .join(' ')
                                    .trim()}
                            >
                                {percent}%
                            </p>
                        ) : macroPercents ? (
                            <span className="mt-0.5 block h-[10px]" aria-hidden="true" />
                        ) : null}
                    </div>
                );
            })}
        </>
    );
}

/**
 * Compact inline macro row — fixed 4-column grid (no fluid shrink overlap).
 *
 * @param {object} props
 * @param {MacroTotals} props.macros
 * @param {string} [props.ariaLabel]
 * @param {Array<'calories' | 'protein' | 'carbs' | 'fat'>} [props.highlightKeys]
 * @param {boolean} [props.muted]
 */
export function PlanMacroSummaryRow({ macros, ariaLabel = 'Macros', highlightKeys = [], muted = false }) {
    return (
        <div className="grid w-full grid-cols-4 gap-2 sm:gap-3" role="group" aria-label={ariaLabel}>
            {PLAN_MACRO_CELL_META.map((cell) => (
                <div key={cell.key} className="min-w-0 text-center">
                    <p
                        className={[
                            'truncate text-sm font-bold tabular-nums leading-none sm:text-[15px]',
                            muted ? 'opacity-70' : '',
                            highlightKeys.includes(cell.key) ? 'text-amber-800' : '',
                        ]
                            .join(' ')
                            .trim()}
                        style={highlightKeys.includes(cell.key) ? undefined : { color: muted ? '#6B7280' : cell.color }}
                    >
                        {formatPlanMacroValue(cell.key, macros?.[cell.key])}
                    </p>
                </div>
            ))}
        </div>
    );
}

/** Column labels for compact consultation macro footer (Cal / Pro / Carb / Fat). */
export function PlanMacroColumnHeaderRow() {
    return (
        <div className="mb-1 grid w-full grid-cols-4 gap-2 sm:gap-3" aria-hidden="true">
            {PLAN_MACRO_CELL_META.map((cell) => (
                <p
                    key={cell.key}
                    className="truncate text-center font-montserrat text-[9px] font-semibold uppercase tracking-[0.12em] text-[#6B7280] sm:text-[10px]"
                >
                    {cell.shortLabel}
                </p>
            ))}
        </div>
    );
}

/**
 * Compact selected macros in the consultation footer — column labels + values only.
 *
 * @param {object} props
 * @param {MacroTotals} props.totals
 * @param {Array<'calories' | 'protein' | 'carbs' | 'fat'>} [props.highlightKeys]
 */
function ConsultationDayMacroFooterGrid({ totals, highlightKeys = [] }) {
    return (
        <div role="table" aria-label="Selected day macros">
            <PlanMacroColumnHeaderRow />
            <PlanMacroSummaryRow macros={totals} ariaLabel="Selected macros" highlightKeys={highlightKeys} />
        </div>
    );
}

/**
 * Stacked category macro rows for meal plan detail / admin day views.
 *
 * @param {object} props
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>>} props.categories
 * @param {Partial<Record<SelectionCategoryKey, MacroTotals>> | null} [props.categoryTargets]
 * @param {string} [props.dayLabel]
 * @param {boolean} [props.compact] Mobile: category title above a full-width 4-col value row.
 */
export function PlanDayMacroBreakdown({ categories, categoryTargets = null, dayLabel, compact = false }) {
    const rows = useMemo(() => buildCategoryMacroBreakdown(categories), [categories]);

    if (rows.length === 0) {
        return null;
    }

    if (compact) {
        return (
            <div className="space-y-3">
                <p className="font-montserrat text-[11px] font-bold uppercase tracking-[0.12em] text-[#5A6B44]">
                    {dayLabel ? `${dayLabel} breakdown` : 'Choice breakdown'}
                </p>
                <div className="grid w-full min-w-0 grid-cols-4 gap-x-2 px-1" aria-hidden="true">
                    {PLAN_MACRO_CELL_META.map((cell) => (
                        <p
                            key={cell.key}
                            className="min-w-0 text-center font-montserrat text-[9px] font-semibold uppercase tracking-[0.08em]"
                            style={{ color: cell.color }}
                        >
                            {cell.shortLabel}
                        </p>
                    ))}
                </div>
                {rows.map((row) => (
                    <div
                        key={row.key}
                        className="rounded-[10px] bg-surface-soft px-3 py-2.5"
                        role="rowgroup"
                        aria-label={`${row.label} macros`}
                    >
                        <p className="mb-2 font-montserrat text-[10px] font-bold leading-tight text-heading">
                            {row.label}
                        </p>
                        <div className="grid w-full min-w-0 grid-cols-4 gap-x-2">
                            <PlanMacroValueCells macros={row.totals} />
                        </div>
                        {categoryTargets?.[row.key] ? (
                            <div className="mt-1.5 grid w-full min-w-0 grid-cols-4 gap-x-2">
                                <PlanMacroValueCells macros={categoryTargets[row.key]} muted />
                            </div>
                        ) : null}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <>
            <p className="col-span-full font-montserrat text-[11px] font-bold uppercase tracking-[0.12em] text-[#5A6B44]">
                {dayLabel ? `${dayLabel} breakdown` : 'Choice breakdown'}
            </p>
            <PlanMacroTableHeader />
            {rows.map((row) => (
                <div key={row.key} className="contents" role="rowgroup" aria-label={`${row.label} macros`}>
                    <div className="contents" role="row">
                        <p
                            className="min-w-0 break-words rounded-l-[10px] bg-surface-soft py-2.5 pl-2 font-montserrat text-[10px] font-bold leading-tight text-heading sm:pl-3 sm:text-xs"
                            role="rowheader"
                        >
                            {row.label}
                        </p>
                        <PlanMacroValueCells
                            macros={row.totals}
                            cellClassName="bg-surface-soft py-2.5"
                            lastCellClassName="rounded-r-[10px]"
                        />
                    </div>
                    {categoryTargets?.[row.key] ? (
                        <div className="contents" role="row">
                            <p className="py-1 pl-2 font-montserrat text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9CA3AF] sm:pl-3">
                                Target
                            </p>
                            <PlanMacroValueCells
                                macros={categoryTargets[row.key]}
                                cellClassName="py-1"
                                muted
                            />
                        </div>
                    ) : null}
                </div>
            ))}
        </>
    );
}

/**
 * Optional soup opt-in control (Full Craft / meal plan detail).
 *
 * @param {object} props
 * @param {boolean} props.checked
 * @param {(next: boolean) => void} props.onChange
 * @param {string} [props.header]
 */
export function SoupOfTheDayOptIn({ checked, onChange, header = 'Soups for this day' }) {
    return (
        <div className="relative isolate w-full overflow-x-clip overflow-y-visible py-0.5">
            <p className="px-4 font-montserrat text-[15px] font-bold leading-snug tracking-tight text-heading sm:text-base md:px-0">
                {header}
            </p>
            <button
                type="button"
                aria-pressed={checked}
                className="mt-2 flex w-full max-w-full items-center justify-start gap-3 px-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44]/35 focus-visible:ring-offset-2 sm:mt-2.5 md:px-0"
                onClick={() => onChange(!checked)}
            >
                <SquareCheckbox checked={checked} presentational className="shrink-0" />
                <span className="min-w-0 truncate whitespace-nowrap font-body text-xs font-normal leading-none tracking-tight text-heading sm:text-sm">
                    Add soup for this day — pick one: vegan or bone broth (optional)
                </span>
            </button>
        </div>
    );
}

/**
 * Full-width macro panel for meal plan detail pages (day totals + category breakdown).
 * Day-total values stay; the "{day} total" title label is omitted.
 *
 * @param {object} props
 * @param {MacroTotals} props.activeDayTotals
 * @param {MacroTotals | null} [props.dayMacroTargets]
 * @param {Partial<Record<SelectionCategoryKey, MacroTotals>> | null} [props.categoryMacroTargets]
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>>} [props.categories]
 * @param {string} [props.dayLabel]
 * @param {string} [props.planCategoryLabel]
 * @param {Record<string, unknown> | null | undefined} [props.nutritionPlan]
 */
export function PlanMacroSummaryPanel({
    activeDayTotals,
    dayMacroTargets = null,
    categoryMacroTargets = null,
    categories,
    dayLabel = 'Day',
    planCategoryLabel = '',
    nutritionPlan = null,
}) {
    const selectedMacroPercents = useMemo(
        () => macroCaloriePercentsFromGrams(activeDayTotals),
        [activeDayTotals],
    );
    const targetMacroPercents = useMemo(
        () => macroSplitPercentagesFromPlan(nutritionPlan),
        [nutritionPlan],
    );

    return (
        <div className="w-full min-w-0 overflow-hidden rounded-[12px] border border-gray-200 bg-white px-3 py-4 sm:px-5">
            {planCategoryLabel ? (
                <div className="mb-3">
                    <span className="inline-flex max-w-full truncate rounded-full bg-[#E8EFE0] px-2.5 py-1 font-montserrat text-[10px] font-semibold text-[#5A6B44] sm:px-3 sm:text-xs">
                        {planCategoryLabel}
                    </span>
                </div>
            ) : null}

            {/* Day totals: full-width 4-col grid (no empty label column after removing the title). */}
            <div role="table" aria-label={`${dayLabel} macro summary`}>
                <div className="grid w-full min-w-0 grid-cols-4 items-start gap-x-2 gap-y-2 sm:gap-x-3">
                    {PLAN_MACRO_CELL_META.map((cell) => (
                        <p
                            key={cell.key}
                            className="min-w-0 text-center font-montserrat text-[9px] font-semibold uppercase tracking-[0.08em] sm:text-[10px]"
                            style={{ color: cell.color }}
                        >
                            {cell.shortLabel}
                        </p>
                    ))}
                    <PlanMacroValueCells macros={activeDayTotals} macroPercents={selectedMacroPercents} />
                    {dayMacroTargets ? (
                        <PlanMacroValueCells
                            macros={dayMacroTargets}
                            macroPercents={targetMacroPercents}
                            muted
                        />
                    ) : null}
                </div>
            </div>

            {categories ? (
                <>
                    <div className="mt-4 border-t border-gray-100 pt-3 sm:hidden">
                        <PlanDayMacroBreakdown
                            categories={categories}
                            categoryTargets={categoryMacroTargets}
                            dayLabel={dayLabel}
                            compact
                        />
                    </div>

                    <div
                        className={`mt-4 hidden border-t border-gray-100 pt-3 sm:grid ${PLAN_MACRO_TABLE_GRID}`}
                        role="table"
                        aria-label={`${dayLabel} macro breakdown`}
                    >
                        <PlanDayMacroBreakdown
                            categories={categories}
                            categoryTargets={categoryMacroTargets}
                            dayLabel={dayLabel}
                        />
                    </div>
                </>
            ) : null}
        </div>
    );
}

/**
 * @param {Partial<Record<SelectionCategoryKey, number>> | null | undefined} maxSelectionsByCategory
 * @returns {Record<SelectionCategoryKey, number>}
 */
export function resolveCategoryMaxSelections(maxSelectionsByCategory = null) {
    return {
        ...DEFAULT_FULL_CRAFT_MAX_SELECTIONS,
        ...(maxSelectionsByCategory ?? {}),
    };
}

/**
 * Weekly-schedule crafts: breakfast (when required), mains, and 1–2 fixed picks.
 *
 * @param {Partial<Record<SelectionCategoryKey, string[]>> | null | undefined} categorySelections
 * @param {Partial<Record<SelectionCategoryKey, number>> | null | undefined} [maxSelectionsByCategory]
 * @param {{ requireFixedChoice?: boolean }} [options]
 */
export function isFullCraftCategoriesComplete(
    categorySelections,
    maxSelectionsByCategory = null,
    options = {},
) {
    if (!categorySelections) {
        return false;
    }

    const max = resolveCategoryMaxSelections(maxSelectionsByCategory);
    const requireFixedChoice = options.requireFixedChoice !== false;

    if ((max.breakfasts ?? 0) > 0) {
        if ((categorySelections.breakfasts?.length ?? 0) !== max.breakfasts) {
            return false;
        }
    }

    const coreComplete = FULL_CRAFT_REQUIRED_SELECTION_KEYS.every((key) => {
        const need = max[key] ?? 0;
        const have = categorySelections[key]?.length ?? 0;

        return have === need;
    });

    if (!coreComplete) {
        return false;
    }

    return !requireFixedChoice || isFixedChoiceComplete(categorySelections);
}

/**
 * @param {Partial<Record<SelectionCategoryKey, string[]>> | null | undefined} categorySelections
 * @param {Partial<Record<SelectionCategoryKey, number>> | null | undefined} [maxSelectionsByCategory]
 * @param {{ requireFixedChoice?: boolean }} [options]
 * @returns {Array<SelectionCategoryKey | 'fixedChoice'>}
 */
export function getIncompleteFullCraftCategoryKeys(
    categorySelections,
    maxSelectionsByCategory = null,
    options = {},
) {
    const max = resolveCategoryMaxSelections(maxSelectionsByCategory);
    const requireFixedChoice = options.requireFixedChoice !== false;

    if (!categorySelections) {
        /** @type {Array<SelectionCategoryKey | 'fixedChoice'>} */
        const emptyMissing = [];
        if ((max.breakfasts ?? 0) > 0) {
            emptyMissing.push('breakfasts');
        }
        emptyMissing.push(...FULL_CRAFT_REQUIRED_SELECTION_KEYS);
        if (requireFixedChoice) {
            emptyMissing.push('fixedChoice');
        }

        return emptyMissing;
    }

    /** @type {Array<SelectionCategoryKey | 'fixedChoice'>} */
    const missing = [];

    if ((max.breakfasts ?? 0) > 0 && (categorySelections.breakfasts?.length ?? 0) !== max.breakfasts) {
        missing.push('breakfasts');
    }

    for (const key of FULL_CRAFT_REQUIRED_SELECTION_KEYS) {
        const need = max[key] ?? 0;
        const have = categorySelections[key]?.length ?? 0;

        if (have !== need) {
            missing.push(key);
        }
    }

    if (requireFixedChoice && !isFixedChoiceComplete(categorySelections)) {
        missing.push('fixedChoice');
    }

    return missing;
}

/**
 * @param {SelectionCategoryKey | 'fixedChoice'} key
 * @param {Partial<Record<SelectionCategoryKey, number>> | null | undefined} [maxSelectionsByCategory]
 */
function incompleteSelectionLabelForKey(key, maxSelectionsByCategory = null) {
    if (key === 'meals') {
        const need = resolveCategoryMaxSelections(maxSelectionsByCategory).meals;

        return need === 1 ? '1 main meal' : `${need} main meals`;
    }

    const labels = {
        breakfasts: 'breakfast',
        sideSalads: 'side salad',
        desserts: 'dessert',
        soup: 'soup',
        fixedChoice: 'at least 1 side (up to 2 from side salad, dessert, or soup)',
    };

    return labels[key] ?? key;
}

/**
 * @param {Array<SelectionCategoryKey | 'fixedChoice'>} missingKeys
 * @param {Partial<Record<SelectionCategoryKey, number>> | null | undefined} [maxSelectionsByCategory]
 */
export function incompleteSelectionWarningMessage(missingKeys, maxSelectionsByCategory = null) {
    if (missingKeys.length === 0) {
        return 'Select all required meals before continuing.';
    }

    const parts = missingKeys.map((key) => incompleteSelectionLabelForKey(key, maxSelectionsByCategory));

    if (parts.length === 1) {
        return `Please select a ${parts[0]} before continuing.`;
    }

    return `Please select: ${parts.join(', ')}.`;
}

/**
 * @param {number} minWidthPx
 */
function useMinWidth(minWidthPx) {
    const [matches, setMatches] = useState(() => {
        if (typeof window === 'undefined') {
            return false;
        }

        return window.matchMedia(`(min-width: ${minWidthPx}px)`).matches;
    });

    useEffect(() => {
        const mq = window.matchMedia(`(min-width: ${minWidthPx}px)`);
        const onChange = () => setMatches(mq.matches);
        onChange();
        mq.addEventListener('change', onChange);

        return () => mq.removeEventListener('change', onChange);
    }, [minWidthPx]);

    return matches;
}

/**
 * One consultation slot: section header, instructions, and `StackedDeckCarousel` centered in the frame.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {ConsultationMeal[]} props.cards
 * @param {string[]} props.selectedIds
 * @param {number} props.maxSelected
 * @param {(meal: ConsultationMeal) => void} props.onSelect
 * @param {string} [props.deckScopeKey]
 * @param {number} [props.sectionStackOrder]
 * @param {boolean} [props.deckOnly]
 * @param {boolean} [props.showSelectionSubheader] Show "Select 1 • 0/1" hint without section title (soup deck).
 * @param {SelectionCategoryKey} [props.sectionKey]
 * @param {boolean} [props.validationFlash]
 * @param {boolean} [props.readOnly]
 * @param {boolean} [props.showSelectedState] Locked selection: show green SELECTED chrome without toggling.
 * @param {(meal: ConsultationMeal) => void} [props.onViewDetails]
 * @param {(meal: ConsultationMeal) => void} [props.onEditMeal]
 * @param {boolean} [props.isLoading] Show a skeleton while scheduled meals are still loading.
 * @param {string | null} [props.notice] Message shown on this section only.
 */
export function MealSlotCarousel({
    title,
    cards,
    selectedIds,
    maxSelected,
    onSelect,
    deckScopeKey,
    sectionStackOrder = 0,
    deckOnly = false,
    showSelectionSubheader = false,
    sectionKey,
    validationFlash = false,
    readOnly = false,
    showSelectedState = false,
    onViewDetails,
    onEditMeal,
    isLoading = false,
    notice = null,
}) {
    const selectedSet = new Set(selectedIds.map((id) => normalizeConsultationMealId(id)));
    const stackZ = 35 + sectionStackOrder * 6;
    const isDesktopViewport = useMinWidth(768);
    const showSwipeHint = cards.length > 2 && !isDesktopViewport;

    const [focusedMealId, setFocusedMealId] = useState(/** @type {string | null} */ (null));

    useEffect(() => {
        setFocusedMealId(null);
    }, [deckScopeKey]);

    const handleSelect = useCallback(
        (meal) => {
            setFocusedMealId(normalizeConsultationMealId(meal.id));
            onSelect?.(/** @type {ConsultationMeal} */ (meal));
        },
        [onSelect],
    );

    const focusIndex = (() => {
        const preferred = focusedMealId ?? (selectedIds[0] != null ? normalizeConsultationMealId(selectedIds[0]) : '');
        if (!preferred) {
            return 0;
        }

        const index = cards.findIndex(
            (meal) => normalizeConsultationMealId(/** @type {ConsultationMeal} */ (meal).id) === preferred,
        );

        return index >= 0 ? index : 0;
    })();

    const deckSubheader = (() => {
        if (readOnly && showSelectedState) {
            const countPart = `${selectedIds.length}/${maxSelected} selected`;

            return showSwipeHint
                ? `In your plan • ${countPart} • Swipe the deck to browse`
                : `In your plan • ${countPart}`;
        }

        if (readOnly) {
            return showSwipeHint ? `${cards.length} assigned • Swipe the deck to browse` : `${cards.length} assigned`;
        }
        const optionsPart = `${cards.length} option${cards.length === 1 ? '' : 's'}`;
        const selectionPart = maxSelected === 1 ? 'Select 1' : `Select exactly ${maxSelected}`;
        const countPart = `${selectedIds.length}/${maxSelected} selected`;
        return showSwipeHint
            ? `${optionsPart} • ${selectionPart} • ${countPart} • Swipe the deck to browse`
            : `${optionsPart} • ${selectionPart} • ${countPart}`;
    })();

    return (
        <div
            data-mc-section={sectionKey ?? ''}
            className={[
                'relative isolate w-full overflow-x-clip overflow-y-visible rounded-xl py-0 transition-[box-shadow] duration-300',
                validationFlash ? 'ring-2 ring-[#C44F5D] ring-offset-2 ring-offset-white' : '',
            ]
                .join(' ')
                .trim()}
            style={{ zIndex: stackZ }}
        >
            {!deckOnly || showSelectionSubheader ? (
                <div className="mx-auto min-w-0 max-w-full px-4 text-center md:px-0">
                    {!deckOnly && title ? (
                        <p className="font-montserrat text-[15px] font-bold leading-snug tracking-tight text-heading sm:text-base">
                            {title}
                        </p>
                    ) : null}
                    {!readOnly || showSelectedState ? (
                        <p
                            className={`font-body text-xs leading-snug text-body sm:text-sm ${!deckOnly && title ? 'mt-0.5 sm:mt-1' : 'mt-0'}`}
                        >
                            {deckSubheader}
                        </p>
                    ) : null}
                </div>
            ) : null}
            {notice ? (
                <p className="mx-auto mt-2 max-w-full px-4 text-center md:px-0" role="alert">
                    <span className="inline-block rounded-[10px] border border-red-200 bg-red-50 px-3 py-2 font-body text-xs font-semibold text-red-800 sm:text-sm">
                        {notice}
                    </span>
                </p>
            ) : null}

            <div
                className={`relative mx-auto flex w-full max-w-full flex-col items-center justify-center overflow-x-clip overflow-y-visible [-webkit-overflow-scrolling:touch] ${deckOnly ? 'mt-0 min-h-[calc(280px+4.5rem)] px-0 py-0' : 'mt-0.5 min-h-[calc(280px+5.5rem)] px-0 py-1 md:px-0'}`}
                data-consultation-deck=""
            >
                {cards.length === 0 ? (
                    isLoading ? (
                        <div
                            className="mx-auto w-full max-w-[320px] animate-pulse rounded-[16px] border border-gray-200 bg-white p-4 shadow-sm"
                            aria-busy="true"
                            aria-label="Loading meal"
                        >
                            <div className="aspect-[4/3] w-full rounded-[12px] bg-gray-200" />
                            <div className="mt-4 h-4 w-3/4 rounded bg-gray-200" />
                            <div className="mt-3 flex gap-2">
                                <div className="h-8 flex-1 rounded bg-gray-100" />
                                <div className="h-8 flex-1 rounded bg-gray-100" />
                                <div className="h-8 flex-1 rounded bg-gray-100" />
                                <div className="h-8 flex-1 rounded bg-gray-100" />
                            </div>
                            <div className="mt-4 h-10 w-full rounded-full bg-gray-200" />
                        </div>
                    ) : (
                        <p className="font-body text-sm text-[#666666]">
                            {readOnly ? 'No meal assigned for this slot yet.' : 'No options match this slot yet.'}
                        </p>
                    )
                ) : (
                    <div
                        className={[
                            'w-full',
                            cards.length === 2 ? 'md:mx-auto md:max-w-[760px]' : '',
                            cards.length === 3 ? 'md:mx-auto md:max-w-[1120px]' : '',
                        ]
                            .filter(Boolean)
                            .join(' ')}
                    >
                        <div className="relative z-0 w-full min-w-0">
                            <StackedDeckCarousel
                                title=""
                                meals={cards}
                                deckScopeKey={deckScopeKey}
                                forceRibbon={deckOnly}
                                focusIndex={focusIndex}
                                getKey={(m) => /** @type {ConsultationMeal} */ (m).id}
                                renderCard={(m, _idx, { isFront, deckLayout }) => {
                                    const meal = /** @type {ConsultationMeal} */ (m);
                                    const isSelected = selectedSet.has(normalizeConsultationMealId(meal.id));

                                    return (
                                        <CustomerMealCard
                                            deck
                                            ribbon={deckLayout === 'ribbon'}
                                            alignActionsBottom={deckLayout === 'staticPair' || deckLayout === 'ribbon'}
                                            deckStackRole={isFront ? 'front' : 'back'}
                                            title={meal.title ?? ''}
                                            imageUrl={meal.imageUrl}
                                            macros={meal.macros}
                                            selected={isSelected && (!readOnly || showSelectedState)}
                                            assigned={readOnly && isSelected && !showSelectedState}
                                            disabled={false}
                                            hideCraftButton={readOnly && !showSelectedState}
                                            imageLoading={isFront ? 'eager' : 'lazy'}
                                            imageAlt={meal.title ?? ''}
                                            onToggleSelected={readOnly ? undefined : () => handleSelect(meal)}
                                            onViewDetails={() => onViewDetails?.(meal)}
                                            onEdit={onEditMeal ? () => onEditMeal(meal) : undefined}
                                            vibrantCraftWhenAtLimit={false}
                                        />
                                    );
                                }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

/**
 * Pick 1–2 of 3 side categories — side salad, soup, and dessert decks always visible (onboarding UX).
 *
 * @param {object} props
 * @param {Partial<Record<SelectionCategoryKey, string[]>> | null | undefined} props.categorySelections
 * @param {(categoryKey: SelectionCategoryKey, meal: ConsultationMeal) => void} [props.onSelectMeal]
 * @param {string} [props.deckScopePrefix]
 * @param {ConsultationMeal[]} [props.meals]
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>>} [props.assignedMealsByCategory]
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>>} [props.displayDecks] Exact decks shown elsewhere — prefer over rebuilding.
 * @param {ConsultationMeal[]} [props.scheduledSoupMeals]
 * @param {ConsultationMeal[]} [props.soupCatalogMeals]
 * @param {string | null} [props.dietProtocol]
 * @param {boolean} [props.readOnly]
 * @param {boolean} [props.validationFlash]
 * @param {(meal: ConsultationMeal) => void} [props.onViewDetails]
 * @param {(cards: ConsultationMeal[], selectionKey: SelectionCategoryKey) => ConsultationMeal[]} [props.resolveCards]
 */
export function FixedChoicePicker({
    categorySelections,
    onSelectMeal,
    deckScopePrefix = '',
    meals = [],
    assignedMealsByCategory = null,
    displayDecks = null,
    scheduledSoupMeals = [],
    soupCatalogMeals = [],
    dietProtocol = null,
    readOnly = false,
    validationFlash = false,
    onViewDetails,
    resolveCards = null,
}) {
    const [mealLimitWarning, setMealLimitWarning] = useState(/** @type {string | null} */ (null));
    const warningTimerRef = useRef(0);

    const pickEnabled = typeof onSelectMeal === 'function' && !readOnly;

    useEffect(
        () => () => {
            window.clearTimeout(warningTimerRef.current);
        },
        [],
    );

    useEffect(() => {
        setMealLimitWarning(null);
    }, [deckScopePrefix]);

    const fixedChoiceCount = countFixedChoiceSelections(categorySelections);

    const soupDeckMeals = useMemo(() => {
        const assignedSoups = assignedMealsByCategory?.soup;
        const selectedSoupIds = categorySelections?.soup ?? [];
        let soupDeck = [];

        if (assignedSoups && assignedSoups.length > 0) {
            soupDeck = assignedSoups;
        } else if (scheduledSoupMeals.length > 0) {
            soupDeck = scheduledSoupMeals;
        } else {
            const catalog = soupCatalogMeals.length > 0 ? soupCatalogMeals : meals;
            soupDeck = soupOfTheDayMeals(catalog ?? []);
        }

        return capDeckPreservingSelection(soupDeck, selectedSoupIds, CONSULTATION_DECK_OPTION_LIMITS.soup);
    }, [meals, scheduledSoupMeals, soupCatalogMeals, assignedMealsByCategory, categorySelections]);

    const showTransientWarning = useCallback((setter, message) => {
        setter(message);
        window.clearTimeout(warningTimerRef.current);
        warningTimerRef.current = window.setTimeout(() => setter(null), 3200);
    }, []);

    const handleMealSelect = useCallback(
        (categoryKey, meal) => {
            if (!categorySelections || !onSelectMeal) {
                return;
            }

            const { blocked } = applyFixedChoiceToggle(categorySelections, categoryKey, meal.id);

            if (blocked) {
                showTransientWarning(setMealLimitWarning, categoryKey);

                return;
            }

            setMealLimitWarning(null);
            onSelectMeal(categoryKey, meal);
        },
        [categorySelections, onSelectMeal, showTransientWarning],
    );

    const cardsForSection = useCallback(
        (def) => {
            const fromDisplayDecks = displayDecks?.[def.selectionKey];
            if (Array.isArray(fromDisplayDecks) && fromDisplayDecks.length > 0) {
                return fromDisplayDecks;
            }

            if (typeof resolveCards === 'function') {
                const resolved = resolveCards([], def.selectionKey);

                if (resolved.length > 0) {
                    return resolved;
                }
            }

            const assignedCards = assignedMealsByCategory?.[def.selectionKey];
            if (assignedCards && assignedCards.length > 0 && def.selectionKey !== 'desserts' && def.selectionKey !== 'sideSalads') {
                return def.selectionKey === 'soup'
                    ? capDeckPreservingSelection(
                          assignedCards,
                          categorySelections?.soup ?? [],
                          CONSULTATION_DECK_OPTION_LIMITS.soup,
                      )
                    : assignedCards;
            }

            if (def.selectionKey === 'desserts') {
                const catalogSource = (soupCatalogMeals.length > 0 ? soupCatalogMeals : meals) ?? [];

                return consultationDessertDeckForDay(catalogSource, assignedMealsByCategory?.desserts ?? [], {
                    preferBakedDesserts: isBalancedAntiInflammatoryProtocol(dietProtocol),
                    selectedIds: categorySelections?.desserts ?? [],
                });
            }

            if (def.selectionKey === 'sideSalads') {
                const scheduledSideSalads = assignedMealsByCategory?.sideSalads ?? [];
                const deckOptions = consultationSideSaladDeckForDay(
                    meals ?? [],
                    scheduledSideSalads,
                    categorySelections?.sideSalads ?? [],
                );

                if (deckOptions.length > 0) {
                    return deckOptions;
                }
            }

            if (assignedCards && assignedCards.length > 0) {
                return assignedCards;
            }

            if (def.selectionKey === 'soup') {
                return soupDeckMeals;
            }

            return filterMealsByCategory(meals ?? [], def.mealTypeLabel);
        },
        [
            displayDecks,
            assignedMealsByCategory,
            meals,
            resolveCards,
            soupDeckMeals,
            dietProtocol,
            soupCatalogMeals,
            categorySelections,
        ],
    );

    const prefix = deckScopePrefix ? `${deckScopePrefix}-` : '';

    return (
        <div className="relative isolate w-full overflow-x-clip overflow-y-visible py-0.5">
            <div className="mx-auto min-w-0 max-w-full px-4 text-center md:px-0">
                <p className="font-montserrat text-[15px] font-bold leading-snug tracking-tight text-heading sm:text-base">
                    Pick 1–2 of 3 sides
                </p>
                <p className="mt-0.5 font-body text-xs leading-snug text-body sm:text-sm">
                    {pickEnabled
                        ? `Side salad, soup, or dessert • ${fixedChoiceCount}/${FIXED_CHOICE_MAX_COUNT} selected (min ${FIXED_CHOICE_MIN_COUNT})`
                        : `${fixedChoiceCount} selected (standard kitchen portion)`}
                </p>
            </div>

            <div
                className={[
                    'mt-3 space-y-4 transition-[box-shadow] duration-300',
                    validationFlash ? 'rounded-xl ring-2 ring-[#C44F5D] ring-offset-2 ring-offset-white' : '',
                ]
                    .join(' ')
                    .trim()}
            >
                {FIXED_CHOICE_TOGGLE_OPTIONS.map((def, idx) => {
                    const cards = cardsForSection(def);
                    const selectedIds = categorySelections?.[def.selectionKey] ?? [];

                    if (cards.length === 0) {
                        return (
                            <p
                                key={def.selectionKey}
                                className="px-4 text-center font-body text-sm text-[#666666] md:px-0"
                            >
                                No {def.label.toLowerCase()} options for this day yet.
                            </p>
                        );
                    }

                    return (
                        <MealSlotCarousel
                            key={def.selectionKey}
                            sectionKey={def.selectionKey}
                            sectionStackOrder={idx}
                            title={def.header}
                            showSelectionSubheader
                            deckScopeKey={`${prefix}${def.deckSuffix}`}
                            cards={cards}
                            selectedIds={selectedIds}
                            maxSelected={1}
                            readOnly={!pickEnabled}
                            notice={
                                mealLimitWarning === def.selectionKey
                                    ? 'You can pick a maximum of 2 sides. Deselect one to choose a different option.'
                                    : null
                            }
                            onSelect={pickEnabled ? (meal) => handleMealSelect(def.selectionKey, meal) : () => {}}
                            onViewDetails={onViewDetails}
                        />
                    );
                })}
            </div>
        </div>
    );
}

/**
 * @param {object} props
 * @param {() => void} [props.onFooterBack]
 * @param {() => void} [props.onFooterNext]
 * @param {boolean} [props.footerNextDisabled]
 * @param {string} [props.footerNextLabel]
 * @param {string} [props.footerIncompleteMessage]
 * @param {ConsultationMeal[]} [props.scheduledSoupMeals]
 * @param {ConsultationMeal[]} [props.soupCatalogMeals] Full menu catalog for soup fallback (deck meals omit soup).
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>>} [props.assignedMealsByCategory]
 * @param {Partial<Record<SelectionCategoryKey, ConsultationMeal[]>>} [props.displayDecks] Parent-built decks — prefer over rebuilding so footer matches carousels.
 * @param {boolean} [props.categoriesReadOnly]
 * @param {(meal: ConsultationMeal) => void} [props.onViewDetails]
 * @param {(meal: ConsultationMeal) => void} [props.onEditMeal]
 * @param {string} [props.panelClassName] Height class for the viewport-locked panel shell.
 * @param {boolean} [props.documentScroll] Grow with content and scroll the parent (Storybook / embed).
 * @param {boolean} [props.isMenuPending] Adapted menu / weekly schedule still loading from the API.
 * @param {boolean} [props.showSealLoading] Seal / skeleton only on first curation day while pending.
 * @param {boolean} [props.protocolSelectedLayout] Customer day view: inline breakfast/main carousels with CRAFT THIS MEAL.
 */
export default function ChooseYourMeals({
    dayName = '',
    totalKcal = 0,
    dayMacroTotals = null,
    dayMacroTargets = null,
    dayMacroTolerance = null,
    nutritionPlan = null,
    summaryLabel,
    targetCalories = 1200,
    dayCalorieTolerance = 50,
    layout = 'custom',
    meals = [],
    maxSelectionsByCategory,
    categorySelections,
    onToggleCategory,
    deckScopePrefix = '',
    selections = [],
    onSelectMeal,
    maxSelected = 1,
    deckScopeKey = 'choose-meals-deck',
    children,
    craftTitle,
    dayProgressLabel,
    hintText = '',
    navigation,
    onFooterBack,
    onFooterNext,
    footerNextDisabled = false,
    footerNextLabel = 'NEXT',
    footerIncompleteMessage = 'Select all required meals before continuing.',
    scheduledSoupMeals = [],
    soupCatalogMeals = [],
    assignedMealsByCategory = null,
    displayDecks = null,
    categoriesReadOnly = false,
    onViewDetails,
    onEditMeal,
    panelClassName,
    documentScroll = false,
    isMenuPending = false,
    showSealLoading = false,
    dietProtocol = null,
    protocolSelectedLayout = false,
}) {
    const resolvedPanelClassName =
        panelClassName ?? (documentScroll ? 'w-full' : 'h-[100dvh] min-h-screen');
    /** Daily option decks stay interactive whenever the parent wires selection (hides CRAFT THIS MEAL only in true read-only review). */
    const categoryPickEnabled = typeof onToggleCategory === 'function' && !categoriesReadOnly;
    const useProtocolSelectedLayout = Boolean(protocolSelectedLayout) || layout === 'categories';

    const [validationFlashKeys, setValidationFlashKeys] = useState(/** @type {(SelectionCategoryKey | 'fixedChoice')[]} */ ([]));
    const [incompleteWarning, setIncompleteWarning] = useState(/** @type {string | null} */ (null));
    const [optionsSlotKey, setOptionsSlotKey] = useState(/** @type {SelectionCategoryKey | null} */ (null));
    const [sideLimitSection, setSideLimitSection] = useState(
        /** @type {SelectionCategoryKey | null} */ (null),
    );

    const scrollContainerRef = useRef(/** @type {HTMLDivElement | null} */ (null));

    useEffect(() => {
        setOptionsSlotKey(null);
        setSideLimitSection(null);
    }, [dayName, deckScopePrefix]);

    const categoryMaxForDisplay = useMemo(
        () => resolveCategoryMaxSelections(maxSelectionsByCategory),
        [maxSelectionsByCategory],
    );

    const weeklyDisplayDecks = useMemo(() => {
        if (layout !== 'categories') {
            return null;
        }

        if (displayDecks && typeof displayDecks === 'object') {
            const decks = {
                breakfasts: displayDecks.breakfasts ?? [],
                meals: displayDecks.meals ?? [],
                sideSalads: displayDecks.sideSalads ?? [],
                desserts: displayDecks.desserts ?? [],
                soup: displayDecks.soup ?? [],
            };
            const catalog = [...(meals ?? []), ...Object.values(decks).flat()];

            if (decks.sideSalads.length === 0) {
                decks.sideSalads = consultationSideSaladDeckForDay(
                    catalog,
                    assignedMealsByCategory?.sideSalads ?? [],
                    categorySelections?.sideSalads ?? [],
                );
            } else {
                decks.sideSalads = capDeckPreservingSelection(
                    decks.sideSalads,
                    categorySelections?.sideSalads ?? [],
                    CONSULTATION_DECK_OPTION_LIMITS.sidesalad,
                );
            }

            decks.desserts = capDeckPreservingSelection(
                decks.desserts,
                categorySelections?.desserts ?? [],
                CONSULTATION_DECK_OPTION_LIMITS.dessert,
            );
            decks.soup = capDeckPreservingSelection(
                decks.soup,
                categorySelections?.soup ?? [],
                CONSULTATION_DECK_OPTION_LIMITS.soup,
            );

            return decks;
        }

        return buildWeeklyConsultationDisplayDecks({
            meals,
            assignedMealsByCategory,
            scheduledSoupMeals,
            soupCatalogMeals,
            dietProtocol,
            includeBreakfast: (categoryMaxForDisplay.breakfasts ?? 0) > 0,
            selectedIdsByCategory: categorySelections,
        });
    }, [
        layout,
        displayDecks,
        meals,
        assignedMealsByCategory,
        scheduledSoupMeals,
        soupCatalogMeals,
        dietProtocol,
        categoryMaxForDisplay.breakfasts,
        categorySelections,
    ]);

    const selectedFooterMeals = useMemo(() => {
        if (!weeklyDisplayDecks || !categorySelections) {
            return [];
        }

        return selectedMealsFromDisplayDecks(categorySelections, weeklyDisplayDecks);
    }, [weeklyDisplayDecks, categorySelections]);

    const displayFooterMacros = useMemo(() => {
        if (layout === 'categories' && categorySelections) {
            return sumConsultationMealCardMacros(selectedFooterMeals);
        }

        return null;
    }, [layout, categorySelections, selectedFooterMeals]);

    // Categories layout: only sum cards currently on-screen (never parent catalog reconcile).
    const footerMacroTotals =
        layout === 'categories' ? (displayFooterMacros ?? { calories: 0, protein: 0, carbs: 0, fat: 0 }) : dayMacroTotals;

    useLayoutEffect(() => {
        const scroller = scrollContainerRef.current;
        if (scroller) {
            scroller.scrollTop = 0;
        }

        window.scrollTo(0, 0);

        // Consultation embeds scroll the phone-frame parent, not this panel.
        let node = scroller?.parentElement ?? null;
        while (node && node !== document.body) {
            const style = window.getComputedStyle(node);
            const overflowY = style.overflowY;
            const canScroll =
                (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
                node.scrollHeight > node.clientHeight;

            if (canScroll || node.scrollTop > 0) {
                node.scrollTop = 0;
            }

            node = node.parentElement;
        }

        const frame =
            document.querySelector('[data-customer-onboarding-frame]') ||
            document.querySelector('[data-storybook-onboarding-frame]');

        if (frame instanceof HTMLElement) {
            frame.scrollTop = 0;
            frame.querySelectorAll('*').forEach((el) => {
                if (!(el instanceof HTMLElement) || el.scrollTop <= 0) {
                    return;
                }

                const style = window.getComputedStyle(el);
                if (style.overflowY === 'auto' || style.overflowY === 'scroll' || style.overflowY === 'overlay') {
                    el.scrollTop = 0;
                }
            });
        }
    }, [dayName, dayProgressLabel, deckScopePrefix]);

    const wheelDeltaY = useCallback((event, element) => {
        if (event.deltaMode === 1) {
            return event.deltaY * 16;
        }

        if (event.deltaMode === 2) {
            return event.deltaY * element.clientHeight;
        }

        return event.deltaY;
    }, []);

    const forwardWheelToMealScroller = useCallback(
        (event) => {
            const scroller = scrollContainerRef.current;
            if (!scroller) {
                return;
            }

            const deltaY = wheelDeltaY(event, scroller);
            if (deltaY === 0 || Math.abs(deltaY) <= Math.abs(event.deltaX)) {
                return;
            }

            if (!(event.target instanceof Node) || !scroller.contains(event.target)) {
                return;
            }

            const maxScrollTop = scroller.scrollHeight - scroller.clientHeight;
            if (maxScrollTop <= 0) {
                return;
            }

            const canScrollDown = scroller.scrollTop < maxScrollTop - 1;
            const canScrollUp = scroller.scrollTop > 0;

            if ((deltaY > 0 && canScrollDown) || (deltaY < 0 && canScrollUp)) {
                scroller.scrollTop = Math.max(0, Math.min(maxScrollTop, scroller.scrollTop + deltaY));
                event.preventDefault();
                event.stopPropagation();
            }
        },
        [wheelDeltaY],
    );

    useLayoutEffect(() => {
        if (documentScroll) {
            return undefined;
        }

        const scroller = scrollContainerRef.current;
        if (!scroller) {
            return undefined;
        }

        scroller.addEventListener('wheel', forwardWheelToMealScroller, { capture: true, passive: false });
        document.addEventListener('wheel', forwardWheelToMealScroller, { capture: true, passive: false });

        return () => {
            scroller.removeEventListener('wheel', forwardWheelToMealScroller, { capture: true });
            document.removeEventListener('wheel', forwardWheelToMealScroller, { capture: true });
        };
    }, [documentScroll, forwardWheelToMealScroller]);

    useEffect(() => {
        if (
            layout === 'categories' &&
            categorySelections &&
            isFullCraftCategoriesComplete(categorySelections, maxSelectionsByCategory)
        ) {
            setValidationFlashKeys([]);
            setIncompleteWarning(null);
        }
    }, [layout, categorySelections, maxSelectionsByCategory]);

    useEffect(() => {
        if (layout !== 'categories' && !footerNextDisabled) {
            setIncompleteWarning(null);
        }
    }, [layout, footerNextDisabled]);

    const categoriesComplete = useMemo(
        () =>
            layout === 'categories'
                ? isFullCraftCategoriesComplete(categorySelections, maxSelectionsByCategory)
                : true,
        [layout, categorySelections, maxSelectionsByCategory],
    );

    /** Weekly category crafts: gate on slot counts; other layouts defer to `footerNextDisabled`. */
    const craftFooterDisabled = layout === 'categories' ? !categoriesComplete : footerNextDisabled;

    const showIncompleteValidation = useCallback(() => {
        if (layout === 'categories') {
            const missing = getIncompleteFullCraftCategoryKeys(categorySelections, maxSelectionsByCategory);
            setValidationFlashKeys(missing);
            setIncompleteWarning(incompleteSelectionWarningMessage(missing, maxSelectionsByCategory));
            window.setTimeout(() => setValidationFlashKeys([]), 2200);
            return;
        }

        setIncompleteWarning(footerIncompleteMessage);
    }, [layout, categorySelections, maxSelectionsByCategory, footerIncompleteMessage]);

    const handleFooterNextClick = useCallback(() => {
        if (craftFooterDisabled) {
            showIncompleteValidation();
            return;
        }

        setIncompleteWarning(null);
        onFooterNext?.();
    }, [craftFooterDisabled, onFooterNext, showIncompleteValidation]);

    const categorySections = useMemo(() => {
        const hasAssigned = assignedMealsByCategory !== null && assignedMealsByCategory !== undefined;
        const canRender =
            layout === 'categories' &&
            categorySelections &&
            (categoryPickEnabled || categoriesReadOnly) &&
            (hasAssigned || (meals?.length ?? 0) > 0);

        if (!canRender) {
            return null;
        }

        const categoryMax = resolveCategoryMaxSelections(maxSelectionsByCategory);

        const coreSections = FULL_CRAFT_CATEGORY_SECTIONS.filter((def) => {
            if (def.selectionKey === 'breakfasts') {
                return (categoryMax.breakfasts ?? 0) > 0;
            }

            return def.selectionKey === 'meals';
        });

        return coreSections.map((def, idx) => {
            const isAutoAssigned =
                !useProtocolSelectedLayout && AUTO_ASSIGNED_SELECTION_KEYS.includes(def.selectionKey);
            const cardsFromDecks = weeklyDisplayDecks?.[def.selectionKey] ?? [];
            const cards =
                isAutoAssigned && isMenuPending && cardsFromDecks.length === 0 ? [] : cardsFromDecks;
            const max =
                maxSelectionsByCategory?.[def.selectionKey] !== undefined
                    ? /** @type {number} */ (maxSelectionsByCategory[def.selectionKey])
                    : def.defaultMax;
            const selectedIds = (categorySelections[def.selectionKey] ?? []).map((id) =>
                normalizeConsultationMealId(id),
            );
            const prefix = deckScopePrefix ? `${deckScopePrefix}-` : '';
            const flash = validationFlashKeys.includes(def.selectionKey);
            const mealTitle =
                def.selectionKey === 'meals' && max === 1 ? 'Choose Your Meal of the Day' : def.header;

            const slotTitle = useProtocolSelectedLayout
                ? def.selectionKey === 'meals'
                    ? 'Main Meals'
                    : def.selectionKey === 'breakfasts'
                      ? 'Breakfast'
                      : mealTitle
                : mealTitle;

            return (
                <MealSlotCarousel
                    key={def.selectionKey}
                    sectionKey={def.selectionKey}
                    validationFlash={flash}
                    sectionStackOrder={idx}
                    title={slotTitle}
                    deckScopeKey={`${prefix}${def.deckSuffix}`}
                    cards={cards}
                    selectedIds={selectedIds}
                    maxSelected={max}
                    readOnly={
                        useProtocolSelectedLayout
                            ? !categoryPickEnabled
                            : isAutoAssigned || !categoryPickEnabled
                    }
                    showSelectedState={!useProtocolSelectedLayout && isAutoAssigned}
                    isLoading={
                        showSealLoading &&
                        cards.length === 0 &&
                        (useProtocolSelectedLayout || isAutoAssigned)
                    }
                    onSelect={
                        categoryPickEnabled && (useProtocolSelectedLayout || !isAutoAssigned)
                            ? (meal) => onToggleCategory?.(def.selectionKey, meal)
                            : () => {}
                    }
                    onViewDetails={onViewDetails}
                    onEditMeal={onEditMeal}
                />
            );
        });
    }, [
        layout,
        meals,
        categorySelections,
        onToggleCategory,
        maxSelectionsByCategory,
        deckScopePrefix,
        validationFlashKeys,
        assignedMealsByCategory,
        categoriesReadOnly,
        categoryPickEnabled,
        onViewDetails,
        onEditMeal,
        isMenuPending,
        showSealLoading,
        weeklyDisplayDecks,
        useProtocolSelectedLayout,
    ]);

    const protocolFixedChoiceBlock =
        useProtocolSelectedLayout &&
        layout === 'categories' &&
        categorySelections &&
        (categoryPickEnabled || categoriesReadOnly) ? (
            <div className="flex flex-col gap-3">
                <div className="px-4 text-center md:px-0">
                    <p className="font-montserrat text-[15px] font-bold leading-snug tracking-tight text-heading sm:text-base">
                        Pick 1–2 of 3 sides
                    </p>
                    <p className="mt-0.5 font-body text-xs leading-snug text-body sm:text-sm">
                        {`Side salad, soup, or dessert • ${countFixedChoiceSelections(categorySelections)}/${FIXED_CHOICE_MAX_COUNT} selected (min ${FIXED_CHOICE_MIN_COUNT})`}
                    </p>
                </div>
                {FIXED_CHOICE_TOGGLE_OPTIONS.map((def, idx) => {
                    const cards = weeklyDisplayDecks?.[def.selectionKey] ?? [];
                    const selectedIds = (categorySelections[def.selectionKey] ?? []).map((id) =>
                        normalizeConsultationMealId(id),
                    );
                    const prefix = deckScopePrefix ? `${deckScopePrefix}-` : '';

                    return (
                        <MealSlotCarousel
                            key={def.selectionKey}
                            sectionKey={def.selectionKey}
                            sectionStackOrder={FULL_CRAFT_CATEGORY_SECTIONS.length + idx}
                            title={def.header}
                            deckScopeKey={`${prefix}${def.deckSuffix}`}
                            cards={cards}
                            selectedIds={selectedIds}
                            maxSelected={1}
                            readOnly={!categoryPickEnabled}
                            validationFlash={validationFlashKeys.includes('fixedChoice')}
                            notice={
                                sideLimitSection === def.selectionKey
                                    ? 'You can pick a maximum of 2 sides. Deselect one to choose a different option.'
                                    : null
                            }
                            onSelect={
                                categoryPickEnabled
                                    ? (meal) => {
                                          const { blocked } = applyFixedChoiceToggle(
                                              categorySelections,
                                              def.selectionKey,
                                              meal.id,
                                          );

                                          if (blocked) {
                                              setSideLimitSection(def.selectionKey);

                                              return;
                                          }

                                          setSideLimitSection(null);
                                          onToggleCategory?.(def.selectionKey, meal);
                                      }
                                    : () => {}
                            }
                            onViewDetails={onViewDetails}
                            onEditMeal={onEditMeal}
                        />
                    );
                })}
            </div>
        ) : null;

    const fixedChoiceBlock =
        !useProtocolSelectedLayout &&
        layout === 'categories' &&
        categorySelections &&
        (categoryPickEnabled || categoriesReadOnly) ? (
            <div style={{ zIndex: 35 + FULL_CRAFT_CATEGORY_SECTIONS.length * 6 }}>
                <FixedChoicePicker
                    categorySelections={categorySelections}
                    deckScopePrefix={deckScopePrefix}
                    meals={meals}
                    assignedMealsByCategory={assignedMealsByCategory ?? undefined}
                    displayDecks={weeklyDisplayDecks ?? undefined}
                    scheduledSoupMeals={scheduledSoupMeals}
                    soupCatalogMeals={soupCatalogMeals}
                    dietProtocol={dietProtocol}
                    readOnly={!categoryPickEnabled}
                    validationFlash={validationFlashKeys.includes('fixedChoice')}
                    onSelectMeal={categoryPickEnabled ? onToggleCategory : undefined}
                    onViewDetails={onViewDetails}
                />
            </div>
        ) : null;

    const legacySingleDeck =
        layout !== 'categories' &&
        !children &&
        Array.isArray(selections) &&
        meals?.length &&
        typeof onSelectMeal === 'function';

    const optionsSectionDef = useMemo(() => {
        if (!optionsSlotKey) {
            return null;
        }

        return (
            FULL_CRAFT_CATEGORY_SECTIONS.find((section) => section.selectionKey === optionsSlotKey) ??
            FIXED_CHOICE_SECTIONS.find((section) => section.selectionKey === optionsSlotKey) ??
            null
        );
    }, [optionsSlotKey]);

    const optionsCards = optionsSlotKey ? (weeklyDisplayDecks?.[optionsSlotKey] ?? []) : [];
    const optionsSelectedIds = optionsSlotKey
        ? (categorySelections?.[optionsSlotKey] ?? []).map((id) => normalizeConsultationMealId(id))
        : [];
    let optionsMaxSelected = 1;
    if (optionsSlotKey) {
        if (FIXED_CHOICE_CATEGORY_KEYS.includes(optionsSlotKey)) {
            optionsMaxSelected = 1;
        } else if (maxSelectionsByCategory?.[optionsSlotKey] !== undefined) {
            optionsMaxSelected = /** @type {number} */ (maxSelectionsByCategory[optionsSlotKey]);
        } else {
            optionsMaxSelected = optionsSectionDef?.defaultMax ?? 1;
        }
    }
    const optionsPrefix = deckScopePrefix ? `${deckScopePrefix}-` : '';

    const optionsScreen =
        useProtocolSelectedLayout && optionsSlotKey && optionsSectionDef && categorySelections ? (
            <ProtocolMealOptionsScreen
                dayLabel={dayName}
                sectionTitle={
                    optionsSlotKey === 'meals'
                        ? 'Main Meals'
                        : optionsSlotKey === 'breakfasts'
                          ? 'Breakfast'
                          : optionsSectionDef.header
                }
                onBack={() => setOptionsSlotKey(null)}
                onConfirm={() => setOptionsSlotKey(null)}
            >
                <MealSlotCarousel
                    title=""
                    deckOnly
                    cards={optionsCards}
                    selectedIds={optionsSelectedIds}
                    maxSelected={optionsMaxSelected}
                    onSelect={(meal) => {
                        if (!categoryPickEnabled) {
                            return;
                        }

                        onToggleCategory?.(optionsSlotKey, meal);
                    }}
                    deckScopeKey={`${optionsPrefix}${optionsSlotKey}-options`}
                    onViewDetails={onViewDetails}
                    onEditMeal={onEditMeal}
                />
            </ProtocolMealOptionsScreen>
        ) : null;

    const mainScrollable =
        layout === 'categories' ? (
            useProtocolSelectedLayout ? (
                <div className="flex flex-col gap-3" role="list" aria-label="Meal sections">
                    {categorySections}
                    {protocolFixedChoiceBlock}
                </div>
            ) : (
                <div className="flex flex-col gap-1.5 md:gap-2">
                    {categorySections}
                    {fixedChoiceBlock}
                </div>
            )
        ) : children ? (
            children
        ) : legacySingleDeck ? (
            <MealSlotCarousel
                sectionStackOrder={0}
                title="Meals"
                cards={meals}
                selectedIds={selections}
                maxSelected={maxSelected}
                onSelect={onSelectMeal}
                deckScopeKey={deckScopeKey}
                onViewDetails={onViewDetails}
            />
        ) : null;

    const showFooterNav = typeof onFooterNext === 'function';

    const showLegacyNavigation = typeof onFooterNext !== 'function' && navigation;

    const macroHighlightKeys = useMemo(() => {
        if (!footerMacroTotals || !dayMacroTargets) {
            return [];
        }

        const tolerance = {
            protein: dayMacroTolerance?.protein ?? 15,
            carbs: dayMacroTolerance?.carbs ?? 20,
            fat: dayMacroTolerance?.fat ?? 15,
        };

        /** @type {Array<'calories' | 'protein' | 'carbs' | 'fat'>} */
        const keys = [];

        if (Math.abs(Math.round(footerMacroTotals.calories) - Math.round(dayMacroTargets.calories)) > dayCalorieTolerance) {
            keys.push('calories');
        }

        if (Math.abs(Math.round(footerMacroTotals.protein) - Math.round(dayMacroTargets.protein)) > tolerance.protein) {
            keys.push('protein');
        }

        if (Math.abs(Math.round(footerMacroTotals.carbs) - Math.round(dayMacroTargets.carbs)) > tolerance.carbs) {
            keys.push('carbs');
        }

        if (Math.abs(Math.round(footerMacroTotals.fat) - Math.round(dayMacroTargets.fat)) > tolerance.fat) {
            keys.push('fat');
        }

        return keys;
    }, [footerMacroTotals, dayMacroTargets, dayMacroTolerance, dayCalorieTolerance]);

    const dayMacroSummary = (
        <>
            {incompleteWarning ? (
                <div
                    className="mb-3 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3"
                    role="alert"
                    aria-live="polite"
                >
                    <p className="font-body text-sm font-semibold text-red-800">{incompleteWarning}</p>
                </div>
            ) : null}

            {footerMacroTotals ? (
                <ConsultationDayMacroFooterGrid
                    totals={
                        footerMacroTotals.calories > 0
                            ? footerMacroTotals
                            : { calories: 0, protein: 0, carbs: 0, fat: 0 }
                    }
                    highlightKeys={footerMacroTotals.calories > 0 ? macroHighlightKeys : []}
                />
            ) : null}

            {dayProgressLabel ? (
                <p className="mt-2 font-body text-sm leading-snug text-body">{dayProgressLabel}</p>
            ) : null}
        </>
    );

    const footerNav = showFooterNav ? (
        <div
            className={[
                'flex flex-wrap items-center gap-3',
                useProtocolSelectedLayout
                    ? 'mt-2 justify-center'
                    : [
                          'mt-6 border-t border-gray-200 pt-4',
                          typeof onFooterBack === 'function' ? 'justify-between' : 'justify-center',
                      ].join(' '),
            ].join(' ')}
        >
            {useProtocolSelectedLayout ? null : typeof onFooterBack === 'function' ? (
                <Button
                    type="button"
                    label="BACK"
                    variant="outline"
                    size="md"
                    className="min-w-[120px] px-10"
                    onClick={onFooterBack}
                />
            ) : (
                <span className="hidden min-w-[120px] sm:block" aria-hidden="true" />
            )}
            <Button
                type="button"
                label={footerNextLabel}
                variant="primary"
                size="md"
                aria-disabled={craftFooterDisabled}
                className={['min-w-[140px] px-10', craftFooterDisabled ? 'opacity-60' : ''].join(' ')}
                onClick={handleFooterNextClick}
            />
        </div>
    ) : null;

    const protocolOuterClassName = [
        'box-border flex w-full flex-col overflow-x-clip bg-white',
        resolvedPanelClassName,
    ]
        .join(' ')
        .trim();

    const legacyOuterClassName = [
        'box-border flex w-full flex-col overflow-x-clip overflow-hidden border border-gray-200 bg-white shadow-sm',
        'max-md:rounded-t-[12px] max-md:border-x-0 max-md:shadow-none md:rounded-[12px]',
        resolvedPanelClassName,
    ]
        .join(' ')
        .trim();

    return (
        <section
            className={useProtocolSelectedLayout ? protocolOuterClassName : legacyOuterClassName}
            aria-label={dayName ? `Crafting your ${String(dayName).trim()}` : 'Crafting your day'}
        >
            {optionsScreen}
            {useProtocolSelectedLayout ? null : (
                <div className="shrink-0 rounded-t-[12px] border-b border-gray-200 bg-white px-4 py-3 max-md:px-4 sm:px-5 sm:py-4 md:px-6 md:py-4">
                    {dayMacroSummary}
                </div>
            )}

            <div
                className={
                    documentScroll
                        ? 'flex w-full flex-col overflow-x-clip'
                        : 'flex min-h-0 flex-1 flex-col overflow-x-clip'
                }
            >
                <div
                    ref={scrollContainerRef}
                    className={
                        useProtocolSelectedLayout
                            ? documentScroll
                                ? 'mc-choose-meals-scroll w-full overflow-x-clip pb-28'
                                : 'mc-choose-meals-scroll min-h-0 flex-1 overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable] pb-28 [-webkit-overflow-scrolling:touch]'
                            : documentScroll
                              ? 'mc-choose-meals-scroll w-full overflow-x-clip pt-2 max-md:px-0 max-md:pb-8 md:px-5 md:pb-10 md:pt-4'
                              : 'mc-choose-meals-scroll min-h-0 flex-1 overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable] pt-2 max-md:px-0 max-md:pb-8 md:px-5 md:pb-10 md:pt-4 [-webkit-overflow-scrolling:touch]'
                    }
                >
                    {useProtocolSelectedLayout ? (
                        <div className="relative z-0 min-w-0">
                            {mainScrollable}
                            {footerNav}
                        </div>
                    ) : (
                        <div className="relative z-0 min-w-0 space-y-0">{mainScrollable}</div>
                    )}
                    {useProtocolSelectedLayout ? null : footerNav ? (
                        <div className="px-4 md:px-0">{footerNav}</div>
                    ) : null}
                    {showLegacyNavigation ? (
                        <div className="relative z-[70] mt-4 border-t border-gray-200/80 bg-white">{navigation}</div>
                    ) : null}
                </div>

                {useProtocolSelectedLayout ? (
                    <div className="sticky bottom-0 z-40 shrink-0 bg-white/95 px-0 pb-2 pt-1 backdrop-blur">
                        <section
                            className="rounded-[12px] border border-gray-200 bg-white px-4 py-3 sm:px-5 sm:py-3"
                            aria-label="Day macros"
                        >
                            {dayMacroSummary}
                        </section>
                    </div>
                ) : null}
            </div>
        </section>
    );
}
