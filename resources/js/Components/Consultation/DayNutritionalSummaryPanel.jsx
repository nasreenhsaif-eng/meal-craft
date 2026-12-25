import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { usePage } from '@inertiajs/react';
import Button from '../Atoms/Button/Button.jsx';
import NutrientBadge from '../MealSystem/NutrientBadge.jsx';
import SafetyAlerts from '../MealSystem/SafetyAlerts.jsx';
import {
    addFavouriteRecipe,
    favouriteRecipeFromMeal,
    isFavouriteRecipe,
    readCustomerFavourites,
    removeFavouriteRecipe,
    writeCustomerFavourites,
} from '../../customer/customerFavourites.js';
import { G6PD_HIGHLIGHT_BADGE } from '../../meal-library/mealSafetyAndSickle.ts';
import { aggregateDayMicronutrientRows } from '../../meal-library/aggregateDayNutritionalData.ts';
import {
    BEST_EFFORT_NUTRIENT_LABELS,
    calculateMicronutrientTargets,
    FLOOR_RDI_TARGET_PERCENT,
} from '../../meal-library/nutrientDailyRdi.ts';
import { resolveMealImageUrl } from '../../meal-library/resolveMealImageUrl.ts';
import CaloricThresholdNotice from './CaloricThresholdNotice.jsx';
import {
    PLAN_MACRO_CATEGORY_ROWS,
    PlanMacroSummaryPanel,
    sumActiveDayMacros,
} from './ChooseYourMeals.jsx';
import ProtocolMealSlotCard from './ProtocolMealSlotCard.jsx';

/**
 * Meal plan / Cook It Yourself may run outside Inertia (Storybook).
 *
 * @returns {number | string | null}
 */
function useOptionalInertiaUserId() {
    try {
        const page = usePage();

        return page.props?.auth?.user?.id ?? null;
    } catch {
        return null;
    }
}

export const DAY_SUMMARY_TABS = /** @type {const} */ ([
    { id: 'meals', label: 'Meals' },
    { id: 'macronutrients', label: 'Macros' },
    { id: 'micronutrients', label: 'Micros' },
    { id: 'allergies', label: 'Allergy' },
]);

/** Macro + micro tabs for day nutrition review during consultation or admin preview. */
export const DAY_MACRO_MICRO_TABS = /** @type {const} */ ([
    { id: 'macronutrients', label: 'Macros' },
    { id: 'micronutrients', label: 'Micros' },
]);

const LIMIT_NUTRIENT_LABELS = new Set(['Sugar (g)', 'Sodium (mg)']);
const RDI_GREEN_CLASS = 'text-[#5A6B44]';
const RDI_RED_CLASS = 'text-[#C44F5D]';
const RDI_NEUTRAL_CLASS = 'text-[#1F2937]';
const RDI_GREEN_MIN_PERCENT = 20;

/**
 * Color % RDI from the same rounded value shown in the table.
 * Limit nutrients (Sugar, Sodium) are green at or below 100% and red above 100%.
 *
 * @param {string} label
 * @param {number | null | undefined} rdiPercent
 * @returns {string}
 */
export function rdiPercentColorClass(label, rdiPercent) {
    if (rdiPercent == null || !Number.isFinite(rdiPercent)) {
        return RDI_NEUTRAL_CLASS;
    }

    const displayedPercent = Math.round(rdiPercent);

    if (LIMIT_NUTRIENT_LABELS.has(label) || label.includes('Sugar') || label.includes('Sodium')) {
        return displayedPercent > 100 ? RDI_RED_CLASS : RDI_GREEN_CLASS;
    }

    if (displayedPercent < FLOOR_RDI_TARGET_PERCENT) {
        return RDI_RED_CLASS;
    }

    if (displayedPercent >= RDI_GREEN_MIN_PERCENT) {
        return RDI_GREEN_CLASS;
    }

    return RDI_NEUTRAL_CLASS;
}

/** @typedef {'meals' | 'macronutrients' | 'micronutrients' | 'allergies'} DaySummaryTabId */

/** @typedef {'macronutrients' | 'micronutrients'} DayMacroMicroTabId */

/**
 * @param {Partial<Record<string, Array<{ title?: string; detailView?: Record<string, unknown> }>>>} categories
 */
export function aggregateDayNutritionInsights(categories) {
    /** @type {Map<string, { label: string; variant?: string }>} */
    const safetyByKey = new Map();
    /** @type {Set<string>} */
    const sickleBadges = new Set();
    let hasG6pdTrigger = false;

    for (const row of PLAN_MACRO_CATEGORY_ROWS) {
        const meals = categories?.[row.key] ?? [];

        for (const meal of meals) {
            const detailView = meal.detailView ?? {};
            const mealAlerts = Array.isArray(detailView.safetyAlerts) ? detailView.safetyAlerts : [];

            if (detailView.hasG6pdTrigger) {
                hasG6pdTrigger = true;
            }

            for (const alert of mealAlerts) {
                if (alert && typeof alert.label === 'string') {
                    const key = `${alert.variant ?? 'allergy'}:${alert.label}`;
                    safetyByKey.set(key, alert);
                }
            }

            const mealSickle = (Array.isArray(detailView.sickleCellHighlights) ? detailView.sickleCellHighlights : []).filter(
                (badge) => badge !== G6PD_HIGHLIGHT_BADGE,
            );
            mealSickle.forEach((badge) => sickleBadges.add(badge));
        }
    }

    return {
        safetyAlerts: [...safetyByKey.values()],
        sickleCellHighlights: [...sickleBadges],
        hasG6pdTrigger,
    };
}

/**
 * @param {Partial<Record<string, Array<{ id?: string; title?: string; macros?: object; detailView?: Record<string, unknown> }>>>} categories
 */
export function listDayMealsWithHighlights(categories) {
    /** @type {Array<{ id: string; title: string; category: string; macros?: object; safetyAlerts: object[]; sickleCellHighlights: string[]; hasG6pdTrigger: boolean; detailView?: object }>} */
    const meals = [];

    for (const row of PLAN_MACRO_CATEGORY_ROWS) {
        for (const meal of categories?.[row.key] ?? []) {
            const detailView = meal.detailView ?? {};
            const mealAlerts = Array.isArray(detailView.safetyAlerts) ? detailView.safetyAlerts : [];
            const mealSickle = (Array.isArray(detailView.sickleCellHighlights) ? detailView.sickleCellHighlights : []).filter(
                (badge) => badge !== G6PD_HIGHLIGHT_BADGE,
            );

            meals.push({
                id: String(meal.id ?? `${row.key}-${meal.title}`),
                title: meal.title ?? 'Meal',
                category: row.label,
                imageUrl: typeof meal.imageUrl === 'string' ? meal.imageUrl : undefined,
                macros: meal.macros,
                safetyAlerts: mealAlerts,
                sickleCellHighlights: mealSickle,
                hasG6pdTrigger: Boolean(detailView.hasG6pdTrigger),
                detailView: meal.detailView,
            });
        }
    }

    return meals;
}

const SICKLE_RDI_FOOTNOTE = 'High Source: ≥20% of daily RDI per serving';

function SummarySection({ title, description, children, tone = 'white' }) {
    const toneClass =
        tone === 'muted' ? 'border-gray-200 bg-surface-soft' : 'border-gray-200 bg-white';
    const hasHeading = Boolean(title) || Boolean(description);

    return (
        <div className={`rounded-[12px] border px-2 py-4 sm:px-5 ${toneClass}`}>
            {title ? (
                <p className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#374151]">{title}</p>
            ) : null}
            {description ? (
                <p className={`font-body text-xs text-[#6B7280] ${title ? 'mt-1' : ''}`.trim()}>{description}</p>
            ) : null}
            <div className={`min-w-0 ${hasHeading ? 'mt-4' : ''}`.trim()}>{children}</div>
        </div>
    );
}

/**
 * Same Crafted-for-you slot cards on Meal Plan Summary and Cook It Yourself.
 *
 * @param {object} props
 * @param {Array<{ id: string; title: string; category: string; imageUrl?: string; macros?: object; safetyAlerts: object[]; sickleCellHighlights: string[]; hasG6pdTrigger: boolean; detailView?: object }>} props.meals
 * @param {(meal: object) => void} [props.onOpenMeal]
 * @param {boolean} [props.fullDetails] Kept for callers; both paths use ProtocolMealSlotCard.
 */
export function DayMealsTabPanel({ meals, onOpenMeal, fullDetails: _fullDetails = false }) {
    const userId = useOptionalInertiaUserId();
    const [favourites, setFavourites] = useState(() => readCustomerFavourites(userId));

    useEffect(() => {
        setFavourites(readCustomerFavourites(userId));
    }, [userId]);

    const handleToggleFavourite = useCallback(
        (meal) => {
            if (userId == null || userId === '' || !meal?.id) {
                return;
            }

            const id = String(meal.id);
            const imageUrl = resolveMealImageUrl(meal.imageUrl || meal.detailView?.imageUrl) || undefined;

            setFavourites((prev) => {
                const next = isFavouriteRecipe(prev, id)
                    ? removeFavouriteRecipe(prev, id)
                    : addFavouriteRecipe(prev, favouriteRecipeFromMeal(meal, imageUrl));
                writeCustomerFavourites(userId, next);

                return next;
            });
        },
        [userId],
    );

    if (meals.length === 0) {
        return <p className="font-body text-sm text-body">No meals assigned for this day.</p>;
    }

    /** @type {Array<{ title: string; meals: typeof meals }>} */
    const slots = [];

    for (const row of PLAN_MACRO_CATEGORY_ROWS) {
        const categoryMeals = meals.filter((meal) => meal.category === row.label);
        if (categoryMeals.length === 0) {
            continue;
        }

        slots.push({ title: row.label, meals: categoryMeals });
    }

    if (slots.length === 0) {
        return <p className="font-body text-sm text-body">No meals assigned for this day.</p>;
    }

    const favouritesEnabled = userId != null && userId !== '';

    return (
        <div className="flex flex-col gap-4">
            {slots.map((slot) => (
                <ProtocolMealSlotCard
                    key={slot.title}
                    title={slot.title}
                    selectedMeals={slot.meals}
                    multiSelect={slot.meals.length > 1}
                    onViewDetails={onOpenMeal}
                    isMealFavourited={
                        favouritesEnabled
                            ? (meal) => isFavouriteRecipe(favourites, String(meal?.id ?? ''))
                            : undefined
                    }
                    mealLikesCount={
                        favouritesEnabled
                            ? (meal) => {
                                  const base = Number(meal?.likesCount ?? meal?.likes ?? 0);

                                  return Number.isFinite(base) ? Math.max(0, Math.round(base)) : 0;
                              }
                            : undefined
                    }
                    onToggleFavourite={favouritesEnabled ? handleToggleFavourite : undefined}
                />
            ))}
        </div>
    );
}

/**
 * @param {object} props
 * @param {Partial<Record<string, unknown[]>>} props.categories
 * @param {string} [props.dayLabel]
 * @param {string} [props.planCategoryLabel]
 * @param {string | null | undefined} [props.craftKey] Reserved for callers; day targets are not shown.
 * @param {number} [props.planTierCalories] Reserved for callers; day targets are not shown.
 * @param {Record<string, unknown> | null | undefined} [props.nutritionPlan]
 */
export function DayMacronutrientsTabPanel({
    categories,
    dayLabel = 'Day',
    planCategoryLabel = '',
    craftKey: _craftKey = 'full',
    planTierCalories: _planTierCalories = 0,
    nutritionPlan = null,
}) {
    const activeDayTotals = useMemo(() => sumActiveDayMacros(categories), [categories]);

    return (
        <PlanMacroSummaryPanel
            activeDayTotals={activeDayTotals}
            categories={categories}
            dayLabel={dayLabel}
            planCategoryLabel={planCategoryLabel}
            nutritionPlan={nutritionPlan}
        />
    );
}

function MicronutrientRdiTable({ rows }) {
    if (rows.length === 0) {
        return (
            <p className="font-body text-sm text-body">No micronutrient data available for this day.</p>
        );
    }

    /** @type {Array<{ title: string; order: number; rows: typeof rows }>} */
    const sections = [];
    /** @type {Map<string, { title: string; order: number; rows: typeof rows }>} */
    const sectionByTitle = new Map();

    for (const row of rows) {
        const section = sectionByTitle.get(row.sectionTitle) ?? {
            title: row.sectionTitle,
            order: row.sectionOrder,
            rows: [],
        };

        if (!sectionByTitle.has(row.sectionTitle)) {
            sectionByTitle.set(row.sectionTitle, section);
            sections.push(section);
        }

        section.rows.push(row);
    }

    sections.sort((a, b) => a.order - b.order);

    return (
        <div
            role="region"
            aria-label="Micronutrients with percent RDI"
            className="w-full overflow-x-auto rounded-[12px] border border-gray-200 bg-white"
        >
            <table className="w-full min-w-0 border-collapse text-left text-sm">
                <thead>
                    <tr className="border-b border-gray-200 bg-surface-soft">
                        <th className="px-3 py-2.5 font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#374151]">
                            Nutrient
                        </th>
                        <th className="px-3 py-2.5 text-right font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#374151]">
                            Full day
                        </th>
                        <th className="px-3 py-2.5 text-right font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#374151]">
                            % RDI
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {sections.map((section) => (
                        <Fragment key={section.title}>
                            <tr className="bg-surface-soft">
                                <td
                                    colSpan={3}
                                    className="px-3 py-2 font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-[#5A6B44]"
                                >
                                    {section.title}
                                </td>
                            </tr>
                            {section.rows.map((row) => (
                                <tr key={`${section.title}-${row.label}`} className="border-b border-gray-100 last:border-b-0">
                                    <td className="px-3 py-2.5 font-montserrat text-sm font-medium leading-snug text-[#374151]">
                                        {row.label}
                                        {BEST_EFFORT_NUTRIENT_LABELS.has(row.label) ? (
                                            <span className="ml-1.5 font-body text-xs font-normal text-body">
                                                (best effort)
                                            </span>
                                        ) : null}
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-montserrat text-sm font-bold tabular-nums text-[#1F2937]">
                                        {row.formattedTotal}
                                    </td>
                                    <td
                                        className={[
                                            'whitespace-nowrap px-3 py-2.5 text-right font-montserrat text-sm font-bold tabular-nums',
                                            rdiPercentColorClass(row.label, row.rdiPercent),
                                        ].join(' ')}
                                    >
                                        {row.formattedRdiPercent ?? '—'}
                                    </td>
                                </tr>
                            ))}
                        </Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/**
 * @param {object} props
 * @param {Partial<Record<string, unknown[]>>} props.categories
 * @param {string} [props.dayLabel]
 * @param {number} [props.planTierCalories]
 * @param {string | null} [props.sex]
 * @param {string | null} [props.activityLevel]
 * @param {number | null} [props.dailyCalories]
 */
export function DayMicronutrientsTabPanel({
    categories,
    dayLabel = 'Day',
    planTierCalories = 0,
    sex = null,
    activityLevel = null,
    dailyCalories = null,
}) {
    const micronutrientRows = useMemo(() => {
        const calories = Number(dailyCalories ?? planTierCalories);
        const targets = calculateMicronutrientTargets({
            sex: sex ?? 'female',
            activityLevel: activityLevel ?? 'sedentary',
            dailyCalories: Number.isFinite(calories) && calories > 0 ? calories : null,
        });

        return aggregateDayMicronutrientRows(categories, targets);
    }, [activityLevel, categories, dailyCalories, planTierCalories, sex]);

    return (
        <div className="space-y-4">
            <p className="font-body text-xs text-[#6B7280]">
                {`Full-day totals and % of daily reference intake for ${dayLabel}.`}
            </p>
            <MicronutrientRdiTable rows={micronutrientRows} />
            <CaloricThresholdNotice planTierCalories={planTierCalories} />
            <button
                type="button"
                className="w-full rounded-[12px] border border-[#6E8C47]/25 bg-[#6E8C47]/10 px-3 py-3 text-left outline-none transition hover:bg-[#6E8C47]/15 focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2"
            >
                <span className="font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-[#5A6B44]">
                    Vitamin D
                </span>
                <span className="mt-1 block font-body text-sm leading-snug text-[#374151]">
                    Vitamin D is shown as a best-effort estimate — it is difficult to reach 100% from food alone.
                    The best source is sun exposure.
                </span>
            </button>
        </div>
    );
}

/**
 * @param {object} props
 * @param {Partial<Record<string, unknown[]>>} props.categories
 */
export function DayAllergySafetyTabPanel({ categories }) {
    const insights = useMemo(() => aggregateDayNutritionInsights(categories), [categories]);

    return (
        <div className="space-y-6">
            {insights.hasG6pdTrigger ? (
                <div className="rounded-[12px] border-2 border-[#B91C1C] bg-[#FEF2F2] p-4 shadow-sm">
                    <p className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#991B1B]">
                        G6PD safety
                    </p>
                    <div className="mt-3">
                        <NutrientBadge type="G6PD Safety Alert" />
                    </div>
                    <p className="mt-2 font-body text-sm text-[#7F1D1D]">
                        One or more meals today contain ingredients flagged as unsafe for G6PD deficiency.
                    </p>
                </div>
            ) : null}

            <SummarySection title="Allergy &amp; safety alerts">
                {insights.safetyAlerts.length > 0 ? (
                    <SafetyAlerts alerts={insights.safetyAlerts} />
                ) : (
                    <p className="font-body text-sm text-body">No allergy or safety alerts for this day.</p>
                )}
            </SummarySection>
        </div>
    );
}

/**
 * @param {object} props
 * @param {Partial<Record<string, unknown[]>>} props.categories
 */
export function DaySickleCellTabPanel({ categories }) {
    const insights = useMemo(() => aggregateDayNutritionInsights(categories), [categories]);

    const mealsWithSickle = useMemo(
        () =>
            listDayMealsWithHighlights(categories).filter(
                (meal) => meal.sickleCellHighlights.length > 0 || meal.hasG6pdTrigger,
            ),
        [categories],
    );

    return (
        <div className="space-y-6">
            <SummarySection title="Sickle cell highlights" description={SICKLE_RDI_FOOTNOTE} tone="muted">
                <div className="flex flex-wrap gap-2">
                    {insights.sickleCellHighlights.length > 0 ? (
                        insights.sickleCellHighlights.map((badge) => <NutrientBadge key={badge} type={badge} />)
                    ) : (
                        <p className="font-body text-sm text-body">—</p>
                    )}
                </div>
            </SummarySection>

            {mealsWithSickle.length > 0 ? (
                <SummarySection title="By meal">
                    <ul className="space-y-4">
                        {mealsWithSickle.map((meal) => (
                            <li key={meal.id} className="border-t border-gray-100 pt-4 first:border-t-0 first:pt-0">
                                <p className="font-montserrat text-sm font-bold text-heading">{meal.title}</p>
                                <p className="font-body text-xs text-body">{meal.category}</p>
                                {meal.sickleCellHighlights.length > 0 ? (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {meal.sickleCellHighlights.map((badge) => (
                                            <NutrientBadge key={`${meal.id}-${badge}`} type={badge} />
                                        ))}
                                    </div>
                                ) : null}
                            </li>
                        ))}
                    </ul>
                </SummarySection>
            ) : null}
        </div>
    );
}

/**
 * Tabbed macronutrients + micronutrients panel for a single day (consultation or admin preview).
 *
 * @param {object} props
 * @param {Partial<Record<string, unknown[]>>} props.categories
 * @param {string} [props.dayLabel]
 * @param {string} [props.planCategoryLabel]
 * @param {string | null | undefined} [props.craftKey]
 * @param {number} [props.planTierCalories]
 * @param {string | null} [props.sex]
 * @param {string | null} [props.activityLevel]
 * @param {number | null} [props.dailyCalories]
 * @param {Record<string, unknown> | null | undefined} [props.nutritionPlan]
 * @param {DayMacroMicroTabId} [props.initialTab]
 */
export function DayMacroMicroTabPanel({
    categories,
    dayLabel = 'Day',
    planCategoryLabel = '',
    craftKey = 'full',
    planTierCalories = 0,
    sex = null,
    activityLevel = null,
    dailyCalories = null,
    nutritionPlan = null,
    initialTab = 'macronutrients',
}) {
    const [tab, setTab] = useState(initialTab);

    return (
        <div className="space-y-4">
            <div
                className="flex w-full flex-wrap items-center gap-2"
                role="tablist"
                aria-label={`${dayLabel} nutrition`}
            >
                {DAY_MACRO_MICRO_TABS.map((item) => (
                    <Button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={tab === item.id}
                        label={item.label}
                        variant={tab === item.id ? 'primary' : 'tab'}
                        size="sm"
                        onClick={() => setTab(item.id)}
                        className="shrink-0"
                    />
                ))}
            </div>

            {tab === 'macronutrients' ? (
                <DayMacronutrientsTabPanel
                    categories={categories}
                    dayLabel={dayLabel}
                    planCategoryLabel={planCategoryLabel}
                    craftKey={craftKey}
                    planTierCalories={planTierCalories}
                    nutritionPlan={nutritionPlan}
                />
            ) : (
                <DayMicronutrientsTabPanel
                    categories={categories}
                    dayLabel={dayLabel}
                    planTierCalories={planTierCalories}
                    sex={sex}
                    activityLevel={activityLevel}
                    dailyCalories={dailyCalories}
                />
            )}
        </div>
    );
}

/**
 * @param {object} props
 * @param {DaySummaryTabId} props.tab
 * @param {Partial<Record<string, unknown[]>>} props.categories
 * @param {string} [props.dayLabel]
 * @param {string} [props.planCategoryLabel]
 * @param {number} [props.planTierCalories]
 * @param {string | null | undefined} [props.craftKey]
 * @param {string | null} [props.sex]
 * @param {string | null} [props.activityLevel]
 * @param {number | null} [props.dailyCalories]
 * @param {Record<string, unknown> | null | undefined} [props.nutritionPlan]
 * @param {(meal: object) => void} [props.onOpenMeal]
 * @param {boolean} [props.fullMealDetails]
 */
export default function DayNutritionalSummaryPanel({
    tab,
    categories,
    dayLabel = 'Day',
    planCategoryLabel = '',
    planTierCalories = 0,
    craftKey = 'full',
    sex = null,
    activityLevel = null,
    dailyCalories = null,
    nutritionPlan = null,
    onOpenMeal,
    fullMealDetails = false,
}) {
    const meals = useMemo(() => listDayMealsWithHighlights(categories), [categories]);

    switch (tab) {
        case 'meals':
            return (
                <DayMealsTabPanel meals={meals} onOpenMeal={onOpenMeal} fullDetails={fullMealDetails} />
            );
        case 'macronutrients':
            return (
                <DayMacronutrientsTabPanel
                    categories={categories}
                    dayLabel={dayLabel}
                    planCategoryLabel={planCategoryLabel}
                    craftKey={craftKey}
                    planTierCalories={planTierCalories}
                    nutritionPlan={nutritionPlan}
                />
            );
        case 'micronutrients':
            return (
                <DayMicronutrientsTabPanel
                    categories={categories}
                    dayLabel={dayLabel}
                    planTierCalories={planTierCalories}
                    sex={sex}
                    activityLevel={activityLevel}
                    dailyCalories={dailyCalories}
                />
            );
        case 'allergies':
            return <DayAllergySafetyTabPanel categories={categories} />;
        default:
            return null;
    }
}
