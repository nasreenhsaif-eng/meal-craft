import { useState } from 'react';
import MacroGrid from './MacroGrid.jsx';
import Button from './Atoms/Button.jsx';
import RoundIconButton from './Atoms/Icons/RoundIconButton.jsx';
import { IconEdit } from './Atoms/SvgIcons.jsx';
import MealCraftLogo from './Atoms/Logo/MealCraftLogo.jsx';
import SelectionCheckBadge from './Atoms/Icons/SelectionCheckBadge.jsx';
import {
    MEAL_CARD_DECK_SHELL_CLASS,
    MEAL_CARD_WIDTH_ONLY_CLASS,
} from './Consultation/consultationNanoCardWidth.js';

/**
 * @param {{ className?: string; filled?: boolean }} props
 */
function HeartIcon({ className = '', filled = false }) {
    return (
        <svg className={className} width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
                d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.013a5 5 0 1 1 7.5 6.559Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
                fill={filled ? 'currentColor' : 'none'}
            />
        </svg>
    );
}

/**
 * @param {{
 *   favourited: boolean;
 *   likesCount: number;
 *   onToggleFavourite: () => void;
 *   title: string;
 * }} props
 */
function MealCardFavouriteControl({ favourited, likesCount, onToggleFavourite, title }) {
    const base = Number.isFinite(Number(likesCount)) ? Math.max(0, Math.round(Number(likesCount))) : 0;
    const displayLikes = base + (favourited ? 1 : 0);

    return (
        <button
            type="button"
            onClick={(event) => {
                event.stopPropagation();
                onToggleFavourite();
            }}
            aria-pressed={favourited}
            aria-label={
                favourited
                    ? `Remove ${title} from favourites, ${displayLikes} likes`
                    : `Add ${title} to favourites, ${displayLikes} likes`
            }
            className={[
                'absolute bottom-2 left-2 z-30 inline-flex items-center gap-1 rounded-full px-2 py-1',
                'border border-white/70 bg-white/95 shadow-sm backdrop-blur-[2px] transition-colors',
                favourited ? 'text-[#C44F5D]' : 'text-[#6B7280] hover:text-[#C44F5D]',
            ].join(' ')}
        >
            <HeartIcon filled={favourited} />
            <span className="font-montserrat text-[11px] font-bold tabular-nums underline underline-offset-2">
                {displayLikes}
            </span>
        </button>
    );
}

/**
 * Single {@link MacroGrid} usage — deck vs fixed preview only change wrappers (no duplicate grid markup).
 *
 * @param {{ macros?: { calories: unknown; protein: unknown; carbs: unknown; fat: unknown }; variant: 'deck' | 'nano'; macroAbbreviated?: boolean }} props
 */
function MacroGridSection({ macros, variant, macroAbbreviated = false }) {
    if (!macros) {
        return null;
    }

    const grid = (
        <MacroGrid
            calories={macros.calories}
            protein={macros.protein}
            carbs={macros.carbs}
            fat={macros.fat}
            compact
            {...(variant === 'deck'
                ? {
                      fluid: true,
                      abbreviated: macroAbbreviated,
                      className: '!w-full !max-w-full min-w-0',
                  }
                : { narrow: true })}
        />
    );

    if (variant === 'deck') {
        return (
            <div className="mt-0 w-full min-w-0 shrink px-0">
                {grid}
            </div>
        );
    }

    return <div className="flex justify-center pt-0">{grid}</div>;
}

/**
 * **Consultation / `MealCard/StackedDeckCarousel.jsx` deck card** — use `deck` (+ optional `ribbon`, `deckStackRole`).
 * Flat / protocol deck shells use fixed `336px` everywhere.
 * Standalone “nano” preview uses `deck={false}` (fixed 336×396).
 *
 * Nano mobile-first client card (square photo).
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.imageUrl]
 * @param {string} [props.imageAlt]
 * @param {{ calories: string|number, protein: string|number, carbs: string|number, fat: string|number }} [props.macros] Between title and VIEW DETAILS (compact grid; deck uses fluid width).
 * @param {boolean} [props.selected]
 * @param {boolean} [props.assigned] Assigned-to-plan checkmark without selection chrome.
 * @param {boolean} [props.disabled]
 * @param {() => void} [props.onToggleSelected]
 * @param {() => void} [props.onViewDetails]
 * @param {() => void} [props.onEdit] Admin/plan editor — pencil overlay (matches Meal Library card).
 * @param {boolean} [props.deck] Smaller sequential layout for stacked deck carousels.
 * @param {'front'|'back'|undefined} [props.deckStackRole] Depth cue for carousel: front gets a subtle left-facing stack shadow.
 * @param {'eager'|'lazy'} [props.imageLoading] Hero/front slides should use eager; stack backs use lazy.
 * @param {boolean} [props.ribbon] Options-modal / ribbon carousel (same fixed 336px shell).
 * @param {boolean} [props.alignActionsBottom] Align craft buttons on the same baseline in multi-card rows.
 * @param {boolean} [props.macroAbbreviated] Narrow / two-up deck: CAL · P · C · F labels.
 * @param {string} [props.className] Extra classes on the outer article.
 * @param {boolean} [props.vibrantCraftWhenAtLimit] Deck only: when selection slots are full, keep cards/buttons full-opacity (no greyed deck).
 * @param {boolean} [props.hideCraftButton] Read-only decks: hide CRAFT THIS MEAL (detail view only).
 * @param {boolean} [props.favourited]
 * @param {number} [props.likesCount] Base likes (other users); +1 shown when favourited.
 * @param {() => void} [props.onToggleFavourite]
 */
export default function CustomerMealCard({
    title,
    imageUrl,
    imageAlt = '',
    macros,
    selected = false,
    assigned = false,
    disabled = false,
    onToggleSelected,
    onViewDetails,
    onEdit,
    deck = false,
    deckStackRole,
    ribbon = false,
    alignActionsBottom = false,
    macroAbbreviated = false,
    imageLoading = 'lazy',
    className = '',
    vibrantCraftWhenAtLimit = false,
    hideCraftButton = false,
    favourited = false,
    likesCount = 0,
    onToggleFavourite,
}) {
    const [mediaFailed, setMediaFailed] = useState(false);
    const showImage = Boolean(imageUrl) && !mediaFailed;

    /** Ribbon + static pair: stretch card body so craft buttons share one baseline. */
    const pinActionsBottom = deck && (ribbon || alignActionsBottom);

    const showCheckmark = assigned || selected;
    const showFavourite = typeof onToggleFavourite === 'function';

    /**
     * Flat grid / protocol cards (no carousel stack role) — same elevation as {@link MealCard} `DECK_SHELL`:
     * outer `shadow-md` for selected and unselected alike.
     */
    const isFlatDeckCard = deck && !ribbon && deckStackRole == null;

    /** Selected: inset ring keeps outer card dimensions stable in the carousel track. */
    const selectedShellClass = selected ? 'ring-2 ring-inset ring-[#5A6B44]/35' : '';
    const cardShadowClass = isFlatDeckCard
        ? 'shadow-none'
        : deck
          ? selected
              ? 'shadow-none ring-0'
              : 'shadow-none'
          : selected
            ? 'shadow-none'
            : 'shadow-md';
    /** Mobile 3D stack only — fan depth cue (not used on flat desktop ribbon). */
    const articleDeckStackShadow =
        !isFlatDeckCard && deck && !ribbon && !selected && deckStackRole === 'front'
            ? 'shadow-[-14px_0_28px_-10px_rgba(38,42,34,0.16)]'
            : '';
    /** Mobile stack back cards only. */
    const deckBackRimClass =
        !isFlatDeckCard && deck && !ribbon && !selected && deckStackRole === 'back'
            ? 'ring-1 ring-white/90 shadow-[inset_-1px_0_0_0_rgba(38,42,34,0.06)]'
            : '';
    /** Every deck Nano uses MealCard elevation. */
    const articleShadowDeck = deck ? 'shadow-md' : '';
    const selectedDeckRaise =
        deck && selected ? 'relative z-[1]' : '';

    /**
     * Fixed 336px everywhere (selected slots, sides, options modal).
     */
    const shell = deck
        ? MEAL_CARD_DECK_SHELL_CLASS
        : `${MEAL_CARD_WIDTH_ONLY_CLASS} h-[396px] rounded-card`;
    /** Inner face radius — uniform; no gradient padding inset. */
    const innerR = deck ? 'rounded-card' : 'rounded-[10px]';
    const photoR = deck ? '' : 'rounded-t-[10px]';
    const titleClass = deck ? 'min-h-0 text-[17px] leading-snug' : 'min-h-[32px] text-[14px]';
    const bodyPad = deck ? '' : 'gap-0.5 px-2 pb-10 pt-2';

    const craftPrimaryAria =
        selected === true
            ? `${title} is selected for your craft. Tap to remove from this slot.`
            : `Craft the ${title} meal`;

    return (
        <article
            className={`relative font-montserrat ${shell} ${selectedShellClass} ${articleShadowDeck} ${articleDeckStackShadow} ${deckBackRimClass} ${selectedDeckRaise} ${className}`.trim()}
        >
            {deck ? (
                <div
                    className={`relative flex w-full min-h-0 flex-1 flex-col overflow-hidden bg-white ${innerR} ${cardShadowClass}`.trim()}
                >
                    {/* Landscape-forward hero — shorter than 2:3 portrait so the deck feels wider / less tall. */}
                    <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-surface-soft">
                        {onEdit ? (
                            <div className="absolute left-3 top-3 z-30">
                                <RoundIconButton
                                    icon={<IconEdit />}
                                    ariaLabel={`Edit ${title}`}
                                    intent="default"
                                    onClick={() => {
                                        onEdit();
                                    }}
                                    className="!h-9 !w-9 !min-h-0 !rounded-lg !border-0 !bg-transparent !shadow-none hover:!border-0 hover:!bg-black/[0.06] active:!scale-[95%]"
                                />
                            </div>
                        ) : null}
                        {showCheckmark ? (
                            <div className="pointer-events-none absolute right-2.5 top-2.5 z-30">
                                <SelectionCheckBadge />
                            </div>
                        ) : null}
                        {showImage ? (
                            <img
                                src={imageUrl}
                                alt={imageAlt || title}
                                className="absolute inset-0 h-full w-full object-cover"
                                loading={imageLoading}
                                decoding="async"
                                onError={() => setMediaFailed(true)}
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-surface-soft">
                                <MealCraftLogo
                                    variant="seal-sm"
                                    width={56}
                                    className="opacity-70"
                                    alt="MealCraft"
                                    title="MealCraft"
                                />
                            </div>
                        )}
                        {showFavourite ? (
                            <MealCardFavouriteControl
                                favourited={favourited}
                                likesCount={likesCount}
                                onToggleFavourite={onToggleFavourite}
                                title={title}
                            />
                        ) : null}
                    </div>

                    <div
                        className={`relative flex flex-col gap-0 px-3 pb-2 pt-0 ${pinActionsBottom ? 'min-h-0 flex-1' : ''}`.trim()}
                    >
                        <div
                            className={
                                pinActionsBottom
                                    ? 'flex h-[5.25rem] shrink-0 items-start justify-center'
                                    : 'min-h-[4.5rem] shrink-0'
                            }
                        >
                            <h3
                                className={`mt-2 w-full text-center font-bold leading-snug tracking-tight text-heading ${titleClass}`}
                                style={{
                                    display: '-webkit-box',
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                    WebkitLineClamp: 3,
                                }}
                            >
                                {title}
                            </h3>
                        </div>

                        <MacroGridSection macros={macros} variant="deck" macroAbbreviated={macroAbbreviated} />

                        <button
                            type="button"
                            aria-label={`View details for ${title}`}
                            className={`mx-auto mb-1.5 inline-flex w-full max-w-full items-center justify-center rounded-[12px] px-2 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5A6B44] hover:bg-[#5A6B44]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44] focus-visible:ring-offset-2 ${macros ? 'mt-1' : 'mt-2'}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                onViewDetails?.();
                            }}
                        >
                            VIEW DETAILS
                        </button>

                        {hideCraftButton ? null : (
                            <div
                                className={`w-full shrink-0 pb-0.5 ${pinActionsBottom ? 'mt-auto pt-1' : 'mt-1'}`.trim()}
                            >
                                <Button
                                    type="button"
                                    variant={selected ? 'secondary' : 'ghost'}
                                    size="sm"
                                    disabled={disabled}
                                    label={selected ? 'SELECTED' : 'CRAFT THIS MEAL'}
                                    aria-label={craftPrimaryAria}
                                    className={`w-full justify-center ${
                                        selected ? '' : 'border border-[#5A6B44]'
                                    } ${
                                        disabled && vibrantCraftWhenAtLimit ? '!cursor-default !opacity-100' : ''
                                    }`.trim()}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onToggleSelected?.();
                                    }}
                                />
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div
                    className={`relative flex h-full flex-col overflow-hidden bg-white ${innerR} ${cardShadowClass}`.trim()}
                >
                    {showCheckmark ? (
                        <div className="pointer-events-none absolute right-2 top-2 z-30">
                            <SelectionCheckBadge size="md" />
                        </div>
                    ) : null}

                    <div className={`relative w-full shrink-0 overflow-hidden bg-surface-soft ${photoR}`}>
                        <div className="aspect-square w-full shrink-0">
                            {showImage ? (
                                <img
                                    src={imageUrl}
                                    alt={imageAlt || title}
                                    className="absolute inset-0 h-full w-full object-cover"
                                    loading={imageLoading}
                                    decoding="async"
                                    onError={() => setMediaFailed(true)}
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center bg-surface-soft">
                                    <MealCraftLogo
                                        variant="seal-sm"
                                        width={68}
                                        className="opacity-70"
                                        alt="MealCraft"
                                        title="MealCraft"
                                    />
                                </div>
                            )}
                            {showFavourite ? (
                                <MealCardFavouriteControl
                                    favourited={favourited}
                                    likesCount={likesCount}
                                    onToggleFavourite={onToggleFavourite}
                                    title={title}
                                />
                            ) : null}
                        </div>
                    </div>

                    <div className={`relative flex flex-1 flex-col ${bodyPad}`}>
                        <h3
                            className={`w-full text-center ${titleClass} mt-0 font-bold tracking-tight text-heading`}
                            style={{
                                display: '-webkit-box',
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                WebkitLineClamp: 2,
                            }}
                        >
                            {title}
                        </h3>

                        <MacroGridSection macros={macros} variant="nano" />

                        <button
                            type="button"
                            className={`mx-auto inline-flex items-center justify-center rounded-[12px] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5A6B44] hover:bg-[#5A6B44]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44] focus-visible:ring-offset-2 ${macros ? 'mt-1' : 'mt-2'}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                onViewDetails?.();
                            }}
                        >
                            VIEW DETAILS
                        </button>

                        {hideCraftButton ? null : (
                            <div className="absolute bottom-2 left-2 right-2">
                                <Button
                                    type="button"
                                    variant={selected ? 'secondary' : 'ghost'}
                                    size="sm"
                                    disabled={disabled}
                                    label={selected ? 'SELECTED' : 'CRAFT THIS MEAL'}
                                    className={`w-full justify-center ${
                                        selected ? '' : 'border border-[#5A6B44]'
                                    }`.trim()}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onToggleSelected?.();
                                    }}
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </article>
    );
}

