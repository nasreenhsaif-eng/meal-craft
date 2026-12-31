import { Fragment, type ReactElement, useCallback, useState } from 'react';
import SafetyAlerts from '../../MealSystem/SafetyAlerts.jsx';
import NutrientBadge from '../../MealSystem/NutrientBadge.jsx';
import MealCraftLogo from '../../Atoms/Logo/MealCraftLogo.jsx';
import { CyclePhaseTag, type CyclePhase } from './CyclePhaseTag';
import { resolveMealImageUrl } from '../../../meal-library/resolveMealImageUrl.ts';
import { mealInstructionStepsForDisplay } from '../../../meal-library/mealInstructionsDisplay.ts';
import { G6PD_HIGHLIGHT_BADGE } from '../../../meal-library/mealSafetyAndSickle.ts';
import { ShoppingIngredientCheckboxRow } from '../Customer/ShoppingIngredientChecklist.jsx';
import { shoppingRowFromDisplayLine } from '../../../customer/customerShoppingList.js';
import ProductDetailDrawer from '../../Shop/ProductDetailDrawer.jsx';
import { readStoredShopRegion } from '../../Shop/shopRegion.js';

export type { CyclePhase };
export { CyclePhaseTag };

export type MealNutritionRow = {
    label: string;
    value: string;
    valueClass?: string;
};

export type MealNutritionSection = {
    title: string;
    rows: MealNutritionRow[];
};

export type MealNutritionalData = {
    sections: MealNutritionSection[];
    valueColumnLabel?: string;
};

export type MealSafetyAlert = {
    label: string;
    variant?: 'allergy' | 'g6pd' | 'dislike';
};

export type MealIngredientSection = {
    title: string;
    items: string[] | MealIngredientItem[];
};

export type MealIngredientItem = {
    line: string;
    ingredientId?: number;
    isBaseRecipe?: boolean;
    hasDiyBreakdown?: boolean;
    cleanPick?: Record<string, unknown> | null;
};

export type MealInstructionSection = {
    title: string;
    steps: string[];
};

export type MealDetailModel = {
    shortDescription?: string;
    cyclePhases: CyclePhase[];
    dietaryTags?: string[];
    hasG6pdTrigger?: boolean;
    safetyAlerts: MealSafetyAlert[];
    sickleCellHighlights?: string[];
    /** Overrides default "Per serving totals" under Nutritional summary headings. */
    nutritionSubheading?: string;
    /** Overrides default sickle-cell RDI helper line beside highlights. */
    sickleRdiFootnote?: string;
    nutritionalData: MealNutritionalData;
    ingredients: string[];
    ingredientItems?: MealIngredientItem[];
    ingredientSections?: MealIngredientSection[];
    /** Legend for raw / dry / pre-cooked prep weights on every recipe. */
    ingredientsPrepNote?: string | null;
    /** Estimated cooked plated weight from raw/dry inputs + pre-cooked bases. */
    cookingYieldNote?: string | null;
    instructions: string[] | string;
    instructionSections?: MealInstructionSection[];
    imageUrl?: string | null;
    imageAlt?: string | null;
    /** @deprecated Use shortDescription */
    description?: string;
};

export type MealDetailViewProps = {
    meal: MealDetailModel;
    className?: string;
    /** Hides the hero image block (used for base recipes without photos). */
    hideImage?: boolean;
    /** When true, omit outer max-height so a parent modal owns scrolling (title stays visible). */
    embedded?: boolean;
    /** Hide cooking instructions (e.g. customer meal-plan summary — DIY covers steps later). */
    hideInstructions?: boolean;
    /** Partner Kitchen: show all ingredients as one comma-separated line. */
    inlineIngredients?: boolean;
    /** DIY: each ingredient line is a checkbox that adds it to the shopping list. */
    shoppingCheckedKeys?: ReadonlySet<string>;
    onToggleShoppingIngredient?: (
        row: { key: string; name: string; unit: string; amount: number; ingredientId: number },
        shouldAdd: boolean,
    ) => void;
    onBaseRecipeClick?: (item: MealIngredientItem) => void;
    /** Rendered under the ingredients list (e.g. Show recipe). */
    afterIngredients?: ReactElement | null;
};

const G6PD_SAFETY_ALERT_BADGE = 'G6PD Safety Alert';

export function MealNutritionSummaryTable({ data }: { data: MealNutritionalData }): ReactElement | null {
    if (!data.sections?.length) {
        return null;
    }

    const valueColumnLabel = data.valueColumnLabel ?? 'Per serving';

    return (
        <div
            role="region"
            aria-label="Nutritional breakdown"
            tabIndex={0}
            className="rounded-[12px] border border-gray-200 bg-white outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5A6B44]/35"
        >
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-gray-200 bg-[#F8F9F6]">
                        <th className="min-w-0 px-2 py-1.5 font-montserrat text-[10px] font-bold uppercase tracking-[0.08em] text-[#374151] sm:px-3 sm:py-2 sm:text-xs sm:tracking-[0.14em]">
                            Nutrient
                        </th>
                        <th className="w-[1%] whitespace-nowrap px-2 py-1.5 text-right font-montserrat text-[10px] font-bold uppercase tracking-[0.08em] text-[#374151] sm:px-3 sm:py-2 sm:text-xs sm:tracking-[0.14em]">
                            {valueColumnLabel}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {data.sections.map((sec) => (
                        <Fragment key={sec.title}>
                            <tr className="bg-[#F8F9F6]">
                                <td
                                    colSpan={2}
                                    className="px-2 py-1.5 font-montserrat text-[10px] font-bold uppercase tracking-[0.08em] text-[#5A6B44] sm:px-3 sm:py-2 sm:text-xs sm:tracking-[0.12em]"
                                >
                                    {sec.title}
                                </td>
                            </tr>
                            {sec.rows.map((r) => (
                                <tr key={`${sec.title}-${r.label}`} className="border-b border-gray-100 last:border-b-0">
                                    <td className="min-w-0 px-2 py-1.5 font-montserrat text-xs font-medium leading-snug text-[#374151] sm:px-3 sm:py-2 sm:text-sm">
                                        {r.label}
                                    </td>
                                    <td
                                        className={[
                                            'w-[1%] whitespace-nowrap px-2 py-1.5 text-right font-montserrat text-xs font-bold tabular-nums text-[#1F2937] sm:px-3 sm:py-2 sm:text-sm',
                                            r.valueClass ?? '',
                                        ].join(' ')}
                                    >
                                        {r.value}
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

function normalizeIngredientItem(item: string | MealIngredientItem): MealIngredientItem {
    if (typeof item === 'string') {
        return { line: item };
    }

    return {
        line: String(item.line ?? ''),
        ingredientId: item.ingredientId,
        isBaseRecipe: item.isBaseRecipe,
        hasDiyBreakdown: item.hasDiyBreakdown,
        cleanPick: item.cleanPick ?? null,
    };
}

function isCookedPlatedPortionLine(line: string): boolean {
    return /\(cooked plated portion\)/i.test(line);
}

function canExpandDiyBreakdown(item: MealIngredientItem): boolean {
    if (item.ingredientId == null || item.ingredientId <= 0) {
        return false;
    }

    if (item.hasDiyBreakdown === false) {
        return false;
    }

    if (item.hasDiyBreakdown === true) {
        return true;
    }

    return item.isBaseRecipe === true || isCookedPlatedPortionLine(item.line);
}

function sectionItems(section: MealIngredientSection | null | undefined): Array<string | MealIngredientItem> {
    return Array.isArray(section?.items) ? section.items : [];
}

function visibleIngredientSections(sections: MealIngredientSection[] | undefined): MealIngredientSection[] {
    if (!Array.isArray(sections)) {
        return [];
    }

    return sections.filter((section) => sectionItems(section).length > 0);
}

function CleanPickBadge({
    onClick,
}: {
    onClick: () => void;
}): ReactElement {
    return (
        <button
            type="button"
            onClick={onClick}
            className="ml-2 inline-flex rounded-full bg-[#6E8C47]/15 px-2 py-0.5 font-montserrat text-[10px] font-bold uppercase tracking-[0.12em] text-[#6E8C47]"
        >
            Clean Pick
        </button>
    );
}

function MealIngredientDiyPanel({
    detailView,
    loading,
    error,
}: {
    detailView: MealDetailModel | null;
    loading: boolean;
    error: string | null;
}): ReactElement {
    if (loading) {
        return (
            <p className="mt-2 font-body text-xs text-[#555555]">Loading DIY ingredients…</p>
        );
    }

    if (error) {
        return (
            <p className="mt-2 font-body text-xs text-[#555555]">{error}</p>
        );
    }

    const diyItems = Array.isArray(detailView?.ingredientItems) && detailView.ingredientItems.length > 0
        ? detailView.ingredientItems
        : (Array.isArray(detailView?.ingredients) ? detailView.ingredients : []);
    const diyLines = diyItems
        .map((item) => normalizeIngredientItem(item).line.trim())
        .filter((line) => line !== '' && line !== 'No component ingredients on file.');
    const instructionSteps = mealInstructionStepsForDisplay(detailView?.instructions ?? []).filter(
        (step) => step.trim() !== '' && step !== 'No written instructions on file.',
    );

    if (diyLines.length === 0 && instructionSteps.length === 0) {
        return (
            <p className="mt-2 font-body text-xs text-[#555555]">No DIY breakdown on file.</p>
        );
    }

    return (
        <div className="mt-2 space-y-3 rounded-[12px] border border-gray-200 bg-[#F8F9F6] px-3 py-3">
            {diyLines.length > 0 ? (
                <div className="space-y-1">
                    <p className="font-montserrat text-[10px] font-bold uppercase tracking-[0.12em] text-[#5A6B44]">
                        DIY ingredients
                    </p>
                    <ul className="space-y-1 font-montserrat text-xs font-medium leading-relaxed text-[#374151] sm:text-sm">
                        {diyLines.map((line, idx) => (
                            <li key={`${idx}-${line}`}>{line}</li>
                        ))}
                    </ul>
                </div>
            ) : null}
            {instructionSteps.length > 0 ? (
                <div className="space-y-1">
                    <p className="font-montserrat text-[10px] font-bold uppercase tracking-[0.12em] text-[#5A6B44]">
                        DIY instructions
                    </p>
                    <ol className="list-decimal space-y-2 pl-4 font-montserrat text-xs font-medium leading-relaxed text-[#374151] sm:text-sm">
                        {instructionSteps.map((step, idx) => (
                            <li key={`${idx}-${step}`} className="whitespace-pre-line pl-1">
                                {step}
                            </li>
                        ))}
                    </ol>
                </div>
            ) : null}
        </div>
    );
}

function MealIngredientLine({
    item,
    expanded,
    onToggleDiy,
}: {
    item: string | MealIngredientItem;
    expanded: boolean;
    onToggleDiy?: () => void;
}): ReactElement {
    const normalized = normalizeIngredientItem(item);
    const canExpand = typeof onToggleDiy === 'function' && canExpandDiyBreakdown(normalized);

    if (canExpand) {
        return (
            <button
                type="button"
                aria-expanded={expanded}
                className="text-left underline decoration-[#5A6B44]/40 underline-offset-2 outline-none hover:text-[#5A6B44] focus-visible:ring-2 focus-visible:ring-[#5A6B44]/35"
                onClick={onToggleDiy}
            >
                {normalized.line}
            </button>
        );
    }

    return <>{normalized.line}</>;
}

export default function MealDetailView({
    meal,
    className = '',
    hideImage = false,
    embedded = false,
    hideInstructions = false,
    inlineIngredients = false,
    shoppingCheckedKeys,
    onToggleShoppingIngredient,
    afterIngredients = null,
}: MealDetailViewProps): ReactElement {
    const [mediaFailed, setMediaFailed] = useState(false);
    const [cleanPickProduct, setCleanPickProduct] = useState<Record<string, unknown> | null>(null);
    const [expandedDiyIds, setExpandedDiyIds] = useState<Record<number, boolean>>({});
    const [diyViews, setDiyViews] = useState<Record<number, MealDetailModel | null>>({});
    const [diyLoadingIds, setDiyLoadingIds] = useState<Record<number, boolean>>({});
    const [diyErrors, setDiyErrors] = useState<Record<number, string | null>>({});
    const shopRegion = readStoredShopRegion('GLOBAL');
    const {
        shortDescription,
        cyclePhases,
        hasG6pdTrigger = false,
        safetyAlerts,
        sickleCellHighlights = [],
        nutritionalData,
        ingredients,
        ingredientItems,
        ingredientSections,
        ingredientsPrepNote,
        cookingYieldNote,
        instructions,
        instructionSections,
        imageUrl,
        imageAlt,
        description,
        nutritionSubheading,
    } = meal;

    const nutritionSubheadingText = nutritionSubheading ?? 'Per serving totals';
    const resolvedImageUrl = resolveMealImageUrl(imageUrl);
    const resolvedImageAlt = String(imageAlt ?? '').trim();
    const showImage = resolvedImageUrl !== '' && !mediaFailed;
    const instructionSteps = mealInstructionStepsForDisplay(instructions);
    const scBadges = sickleCellHighlights.filter((b) => b !== G6PD_HIGHLIGHT_BADGE);

    const shoppingEnabled = typeof onToggleShoppingIngredient === 'function' && !inlineIngredients;
    const visibleSections = visibleIngredientSections(ingredientSections);
    const hasIngredientSections = visibleSections.length > 0;

    const loadDiyBreakdown = useCallback(async (ingredientId: number) => {
        setDiyLoadingIds((current) => ({ ...current, [ingredientId]: true }));
        setDiyErrors((current) => ({ ...current, [ingredientId]: null }));

        try {
            const response = await fetch(`/api/ingredients/${ingredientId}/detail-view`, {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });

            if (!response.ok) {
                throw new Error('Could not load DIY breakdown.');
            }

            const payload = (await response.json()) as { detailView?: MealDetailModel };
            setDiyViews((current) => ({ ...current, [ingredientId]: payload.detailView ?? null }));
        } catch (loadError) {
            setDiyErrors((current) => ({
                ...current,
                [ingredientId]: loadError instanceof Error ? loadError.message : 'Could not load DIY breakdown.',
            }));
        } finally {
            setDiyLoadingIds((current) => ({ ...current, [ingredientId]: false }));
        }
    }, []);

    const toggleDiyBreakdown = useCallback(
        (item: MealIngredientItem) => {
            const ingredientId = item.ingredientId;
            if (ingredientId == null || !canExpandDiyBreakdown(item)) {
                return;
            }

            const nextOpen = !expandedDiyIds[ingredientId];
            setExpandedDiyIds((current) => ({ ...current, [ingredientId]: nextOpen }));

            if (nextOpen && diyViews[ingredientId] == null && !diyLoadingIds[ingredientId]) {
                void loadDiyBreakdown(ingredientId);
            }
        },
        [diyLoadingIds, diyViews, expandedDiyIds, loadDiyBreakdown],
    );

    const renderIngredientContent = (item: string | MealIngredientItem, idSuffix: string) => {
        const normalized = normalizeIngredientItem(item);
        const ingredientId = normalized.ingredientId ?? 0;
        const expanded = Boolean(expandedDiyIds[ingredientId]);
        const canExpand = canExpandDiyBreakdown(normalized);
        const cleanPickBadge =
            normalized.cleanPick && typeof normalized.cleanPick === 'object' ? (
                <CleanPickBadge onClick={() => setCleanPickProduct(normalized.cleanPick ?? null)} />
            ) : null;
        const line = (
            <MealIngredientLine
                item={item}
                expanded={expanded}
                onToggleDiy={canExpand ? () => toggleDiyBreakdown(normalized) : undefined}
            />
        );
        const diyPanel =
            canExpand && expanded ? (
                <MealIngredientDiyPanel
                    detailView={diyViews[ingredientId] ?? null}
                    loading={Boolean(diyLoadingIds[ingredientId])}
                    error={diyErrors[ingredientId] ?? null}
                />
            ) : null;

        if (!shoppingEnabled || !onToggleShoppingIngredient) {
            return (
                <span className="block">
                    <span className="inline-flex flex-wrap items-center gap-1">
                        {line}
                        {cleanPickBadge}
                    </span>
                    {diyPanel}
                </span>
            );
        }

        const row = shoppingRowFromDisplayLine(normalized.line, normalized.ingredientId);

        if (!row) {
            return (
                <span className="block">
                    <span className="inline-flex flex-wrap items-center gap-1">
                        {line}
                        {cleanPickBadge}
                    </span>
                    {diyPanel}
                </span>
            );
        }

        return (
            <span className="block">
                <span className="flex flex-wrap items-center gap-1">
                    <ShoppingIngredientCheckboxRow
                        row={{ ...row, label: normalized.line }}
                        checked={shoppingCheckedKeys?.has(row.key) ?? false}
                        onToggle={onToggleShoppingIngredient}
                        checkboxId={`meal-shop-${idSuffix}-${row.key}`}
                    />
                    {canExpand ? (
                        <button
                            type="button"
                            aria-expanded={expanded}
                            className="font-montserrat text-xs font-semibold text-[#5A6B44] underline underline-offset-2"
                            onClick={() => toggleDiyBreakdown(normalized)}
                        >
                            {expanded ? 'Hide DIY' : 'Show DIY'}
                        </button>
                    ) : null}
                    {cleanPickBadge}
                </span>
                {diyPanel}
            </span>
        );
    };
    const hasStructuredIngredientItems = Array.isArray(ingredientItems) && ingredientItems.length > 0;
    const flatIngredientItems = hasStructuredIngredientItems
        ? ingredientItems
        : (Array.isArray(ingredients) ? ingredients : []).map((line) => ({ line }));
    const visibleInstructionSections = Array.isArray(instructionSections)
        ? instructionSections.filter((section) => Array.isArray(section?.steps) && section.steps.length > 0)
        : [];
    const hasInstructionSections = visibleInstructionSections.length > 0;
    const mealBlurb = String(shortDescription || description || '').trim();

    return (
        <div
            role="region"
            aria-label="Meal details"
            tabIndex={0}
            className={[
                // Embedded: parent modal owns scrolling; stay single-column (viewport `lg` must not split).
                embedded
                    ? 'w-full outline-none'
                    : 'mx-auto max-w-5xl max-h-[min(90vh,calc(100dvh-2rem))] overflow-y-auto overscroll-y-contain rounded-[12px] outline-none focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9F6]',
                'focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44]/45',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
        >
            <div
                className={
                    embedded
                        ? 'grid grid-cols-1 gap-0'
                        : 'grid grid-cols-1 gap-0 lg:grid-cols-[13fr_7fr]'
                }
            >
                <article
                    className={
                        embedded
                            ? 'space-y-4 bg-white px-3 pb-4 pt-0 sm:space-y-5 sm:px-4'
                            : [
                                  'space-y-6 rounded-[12px] border border-gray-200 bg-white p-4 shadow-sm sm:space-y-8 sm:p-6 md:p-8',
                                  'lg:rounded-r-none lg:border-r-0',
                              ].join(' ')
                    }
                >
                    {!hideImage ? (
                        <div
                            className={
                                embedded
                                    ? '-mx-3 mb-3 aspect-[4/3] w-[calc(100%+1.5rem)] max-w-none overflow-hidden bg-[#F8F9F6] sm:-mx-4 sm:w-[calc(100%+2rem)]'
                                    : '-mx-4 -mt-4 mb-4 aspect-[4/3] w-[calc(100%+2rem)] max-w-none overflow-hidden rounded-t-[12px] bg-[#F8F9F6] sm:-mx-6 sm:-mt-6 sm:mb-6 sm:w-[calc(100%+3rem)] md:-mx-8 md:-mt-8 md:w-[calc(100%+4rem)]'
                            }
                        >
                            {showImage ? (
                                <img
                                    src={resolvedImageUrl}
                                    alt={resolvedImageAlt || 'Meal photo'}
                                    className="h-full w-full object-cover"
                                    loading="lazy"
                                    decoding="async"
                                    onError={() => setMediaFailed(true)}
                                />
                            ) : (
                                <div className="flex h-full min-h-[12rem] w-full items-center justify-center bg-[#F8F9F6]">
                                    <MealCraftLogo
                                        variant="seal-sm"
                                        width={72}
                                        className="opacity-70"
                                        alt="No meal image"
                                        title="MealCraft"
                                    />
                                </div>
                            )}
                        </div>
                    ) : null}

                    {mealBlurb ? (
                        <section className="space-y-2" aria-labelledby="meal-detail-description-heading">
                            <h2
                                id="meal-detail-description-heading"
                                className="font-montserrat text-lg font-bold tracking-tight text-[#262A22] md:text-[18px]"
                            >
                                Description
                            </h2>
                            <p className="font-montserrat text-sm font-medium leading-relaxed text-[#555555] md:text-[15px]">
                                {mealBlurb}
                            </p>
                        </section>
                    ) : null}

                    {hasG6pdTrigger ? (
                        <div className="rounded-[12px] border-2 border-[#B91C1C] bg-[#FEF2F2] p-4 shadow-sm">
                            <p className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#991B1B]">
                                G6PD safety
                            </p>
                            <div className="mt-3">
                                <NutrientBadge type={G6PD_SAFETY_ALERT_BADGE} />
                            </div>
                            <p className="mt-2 font-body text-sm text-[#7F1D1D]">
                                This meal contains ingredients flagged as unsafe for G6PD deficiency.
                            </p>
                        </div>
                    ) : null}

                    {safetyAlerts?.length ? (
                        <div className="space-y-2">
                            <p className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#374151]">
                                Safety alerts
                            </p>
                            <SafetyAlerts alerts={safetyAlerts} />
                        </div>
                    ) : null}

                    {scBadges.length > 0 ? (
                        <div className="space-y-2">
                            <p className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#374151]">
                                Nutrient highlights
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {scBadges.map((badge) => (
                                    <NutrientBadge key={badge} type={badge} />
                                ))}
                            </div>
                            <button
                                type="button"
                                className="font-montserrat text-sm font-semibold text-[#5A6B44] underline underline-offset-2 hover:text-[#4A5A38]"
                                onClick={() => {
                                    const target = document.getElementById(
                                        embedded
                                            ? 'meal-detail-nutrition-heading-mobile'
                                            : 'meal-detail-nutrition-heading',
                                    );
                                    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }}
                            >
                                See full nutritional summary
                            </button>
                        </div>
                    ) : null}

                    {cyclePhases?.length ? (
                        <div className="flex flex-wrap gap-2" role="list" aria-label="Cycle phases">
                            {cyclePhases.map((phase) => (
                                <span key={phase} role="listitem" className="inline-flex">
                                    <CyclePhaseTag phase={phase} />
                                </span>
                            ))}
                        </div>
                    ) : null}

                    <section className="space-y-4" aria-labelledby="meal-detail-ingredients-heading">
                        <h2
                            id="meal-detail-ingredients-heading"
                            className="font-montserrat text-lg font-bold tracking-tight text-[#262A22] md:text-[18px]"
                        >
                            Ingredients
                        </h2>
                        {!hideInstructions && String(ingredientsPrepNote ?? '').trim() !== '' ? (
                            <p className="font-montserrat text-sm font-medium leading-relaxed text-[#5A6B44] md:text-[15px]">
                                {String(ingredientsPrepNote).trim()}
                            </p>
                        ) : null}
                        {inlineIngredients ? (
                            <p className="font-montserrat text-sm font-medium leading-relaxed text-[#374151] md:text-[15px]">
                                {(hasIngredientSections
                                    ? visibleSections.flatMap((section) =>
                                          sectionItems(section).map((item) => normalizeIngredientItem(item).line),
                                      )
                                    : flatIngredientItems.map((item) => item.line)
                                )
                                    .map((line) => String(line ?? '').trim())
                                    .filter((line) => line !== '')
                                    .join(', ') || 'No ingredients listed.'}
                            </p>
                        ) : hasIngredientSections ? (
                            <div className="space-y-6">
                                {visibleSections.map((section) => (
                                    <div key={section.title} className="space-y-3">
                                        <h3 className="font-montserrat text-sm font-bold uppercase tracking-[0.12em] text-[#5A6B44]">
                                            {section.title}
                                        </h3>
                                        <ul className="space-y-1 font-montserrat text-sm font-medium leading-relaxed text-[#374151] md:text-[15px]">
                                            {sectionItems(section).map((item, idx) => {
                                                const normalized = normalizeIngredientItem(item);

                                                return (
                                                    <li key={`${section.title}-${idx}-${normalized.line}`}>
                                                        {renderIngredientContent(
                                                            item,
                                                            `${section.title}-${idx}`,
                                                        )}
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <ul className="space-y-1 font-montserrat text-sm font-medium leading-relaxed text-[#374151] md:text-[15px]">
                                {flatIngredientItems.map((item, idx) => (
                                    <li key={`${idx}-${item.line}`}>
                                        {renderIngredientContent(item, String(idx))}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {shoppingEnabled ? (
                            <p className="font-body text-xs text-[#6B7280]">
                                Check an ingredient to add it to your shopping list in My Tools.
                            </p>
                        ) : null}
                        {!hideInstructions && String(cookingYieldNote ?? '').trim() !== '' ? (
                            <p className="font-montserrat text-sm font-medium leading-relaxed text-[#5A6B44] md:text-[15px]">
                                {String(cookingYieldNote).trim()}
                            </p>
                        ) : null}
                        {afterIngredients}
                    </section>

                    {!hideInstructions ? (
                        <section className="space-y-4" aria-labelledby="meal-detail-instructions-heading">
                            <h2
                                id="meal-detail-instructions-heading"
                                className="font-montserrat text-lg font-bold tracking-tight text-[#262A22] md:text-[18px]"
                            >
                                Instructions
                            </h2>
                            {hasInstructionSections ? (
                                <div className="space-y-6">
                                    {visibleInstructionSections.map((section) => (
                                        <div key={section.title} className="space-y-3">
                                            <h3 className="font-montserrat text-sm font-bold uppercase tracking-[0.12em] text-[#5A6B44]">
                                                {section.title}
                                            </h3>
                                            <ol className="list-decimal space-y-4 pl-5 font-montserrat text-sm font-medium leading-relaxed text-[#374151] marker:font-bold md:text-[15px] md:pl-6">
                                                {(Array.isArray(section.steps) ? section.steps : []).map((step, idx) => (
                                                    <li
                                                        key={`${section.title}-${idx}`}
                                                        className="whitespace-pre-line pl-2"
                                                    >
                                                        {step}
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <ol className="list-decimal space-y-4 pl-5 font-montserrat text-sm font-medium leading-relaxed text-[#374151] marker:font-bold md:text-[15px] md:pl-6">
                                    {instructionSteps.map((step, idx) => (
                                        <li key={idx} className="whitespace-pre-line pl-2">
                                            {step}
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </section>
                    ) : null}

                    <section
                        className={embedded ? 'space-y-4' : 'space-y-4 lg:hidden'}
                        aria-labelledby="meal-detail-nutrition-heading-mobile"
                    >
                        <div>
                            <h2
                                id="meal-detail-nutrition-heading-mobile"
                                className="font-montserrat text-lg font-bold tracking-tight text-[#262A22] md:text-[18px]"
                            >
                                Nutritional summary
                            </h2>
                            <p className="mt-1 font-montserrat text-sm font-medium text-[#555555]">{nutritionSubheadingText}</p>
                        </div>
                        <MealNutritionSummaryTable data={nutritionalData} />
                    </section>
                </article>

                {!embedded ? (
                    <aside className="space-y-5 rounded-[12px] border border-gray-200 bg-[#F8F9F6] p-4 sm:space-y-6 sm:p-6 lg:rounded-l-none lg:border-l">
                        <section
                            className="hidden space-y-4 lg:block"
                            aria-labelledby="meal-detail-nutrition-heading"
                        >
                            <div>
                                <h2
                                    id="meal-detail-nutrition-heading"
                                    className="font-montserrat text-lg font-bold tracking-tight text-[#262A22] md:text-[18px]"
                                >
                                    Nutritional summary
                                </h2>
                                <p className="mt-1 font-montserrat text-sm font-medium text-[#555555]">
                                    {nutritionSubheadingText}
                                </p>
                            </div>
                            <MealNutritionSummaryTable data={nutritionalData} />
                        </section>
                    </aside>
                ) : null}
            </div>
            <ProductDetailDrawer
                product={cleanPickProduct}
                region={shopRegion}
                onClose={() => setCleanPickProduct(null)}
            />
        </div>
    );
}
