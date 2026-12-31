import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import Button from '../../Components/Atoms/Button/Button.jsx';
import { IconHeart, IconShield, IconTag } from '../../Components/Atoms/SvgIcons.jsx';
import CategoryBadge from '../../Components/MealSystem/CategoryBadges.jsx';
import CustomerAppBottomNav from '../../Components/Molecules/Customer/CustomerAppBottomNav.jsx';
import FulfillmentOptionCards from '../../Components/Molecules/Customer/FulfillmentOptionCards.jsx';
import CustomerInertiaShell from '../../Layouts/CustomerInertiaShell.jsx';
import { formatCalorieRange } from '../../meal-craft/dailyTargetsCalculator.js';

const PLAYFAIR = { fontFamily: '"Playfair Display", Georgia, serif' };

const KITCHEN_GUIDE_HREF = '/non-toxic-kitchen-guide';
const SCANNER_HREF = '/shop/scanner';

/**
 * @param {{
 *   dailyCalorieTarget?: number | null;
 *   dailyCaloriesMin?: number | null;
 *   dailyCaloriesMax?: number | null;
 * } | null | undefined} profile
 */
function dailyCaloriesDisplay(profile) {
    const min = Number(profile?.dailyCaloriesMin);
    const max = Number(profile?.dailyCaloriesMax);

    if (Number.isFinite(min) && Number.isFinite(max) && min > 0 && max > 0) {
        return formatCalorieRange(min, max);
    }

    const snapped = Number(profile?.dailyCalorieTarget);

    return Number.isFinite(snapped) && snapped > 0 ? snapped : null;
}

/**
 * @param {string | null | undefined} style
 */
function macroStyleLabel(style) {
    if (typeof style !== 'string' || style.trim() === '') {
        return '—';
    }

    return style.replaceAll('_', ' ');
}

/**
 * @param {{ label: string; value: string }} props
 */
function TargetPill({ label, value }) {
    return (
        <div className="min-w-0 rounded-card border border-[#556C37]/25 bg-white px-ds-md py-ds-sm">
            <p className="m-0 font-montserrat text-caption font-semibold uppercase tracking-wide text-[#916F19]">
                {label}
            </p>
            <p className="m-0 mt-1 truncate font-montserrat text-sm font-semibold capitalize text-heading">
                {value}
            </p>
        </div>
    );
}

/**
 * @param {{
 *   Icon: typeof IconShield;
 *   className?: string;
 *   muted?: boolean;
 * }} props
 */
function FeatureIcon({ Icon, className = '', muted = false }) {
    return (
        <span
            className={[
                'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-card',
                muted ? 'bg-white text-form-label' : 'bg-[#556C37]/10 text-[#556C37]',
                className,
            ]
                .join(' ')
                .trim()}
            aria-hidden="true"
        >
            <Icon className="h-5 w-5" />
        </span>
    );
}

/**
 * @param {object} props
 * @param {string} [props.customerName]
 * @param {{
 *   dailyCalorieTarget?: number | null;
 *   dailyCaloriesMin?: number | null;
 *   dailyCaloriesMax?: number | null;
 *   macroSplitStyle?: string | null;
 * } | null} [props.profile]
 * @param {'welcome' | 'receive'} [props.mode]
 * @param {string} [props.deliveryUrl]
 * @param {string} [props.fulfillmentUrl]
 * @param {string} [props.homeUrl]
 * @param {string} [props.profileUrl]
 * @param {string} [props.shopUrl]
 * @param {string} [props.favouritesUrl]
 * @param {string} [props.mealPlanSummaryUrl]
 * @param {string} [props.cartUrl]
 * @param {() => void} [props.onChooseMeals]
 * @param {() => void} [props.onBackFromReceive]
 * @param {(choice: 'partner_kitchen' | 'diy') => void} [props.onFulfillmentContinue]
 * @param {string} [props.chooseByFridayLabel]
 * @param {'diy' | 'partner_kitchen' | null} [props.fulfillmentChoice]
 * @param {boolean} [props.showPlanReady]
 * @param {boolean} [props.canAccessPartnerKitchen]
 * @param {boolean} [props.preview] Marketing embed — same UI, no navigation.
 * @param {'' | 'partner_kitchen' | 'diy'} [props.initialFulfillmentSelected] Storybook: pre-select receive option.
 */
export function WelcomeBackInner({
    customerName = '',
    profile = null,
    mode = 'welcome',
    deliveryUrl = '/checkout/delivery',
    fulfillmentUrl = '/checkout/fulfillment',
    homeUrl = '/app',
    profileUrl = '/app/profile',
    shopUrl = '/app/shop',
    favouritesUrl = '/app/favourites',
    mealPlanSummaryUrl = '/app/meal-plan',
    cartUrl = '/app/cart',
    onChooseMeals,
    onBackFromReceive,
    onFulfillmentContinue,
    chooseByFridayLabel = '',
    fulfillmentChoice = null,
    showPlanReady = true,
    canAccessPartnerKitchen = false,
    preview = false,
    initialFulfillmentSelected = '',
}) {
    const isReceive = mode === 'receive';
    const dailyCaloriesLabel = dailyCaloriesDisplay(profile);
    const homeHref = String(homeUrl || '/app').split('?')[0] || '/app';
    const showChooseMeals = !isReceive && Boolean(profile) && showPlanReady;
    const showMealDeadline =
        showChooseMeals && canAccessPartnerKitchen && fulfillmentChoice === 'partner_kitchen';

    return (
        <CustomerInertiaShell
            customerName={customerName}
            cartUrl={cartUrl}
            embedded={preview}
            footerNav={
                isReceive ? null : (
                    <CustomerAppBottomNav
                        activeTab="home"
                        homeUrl={homeHref}
                        profileUrl={profileUrl}
                        shopUrl={shopUrl}
                        favouritesUrl={favouritesUrl}
                        navigationDisabled={preview}
                    />
                )
            }
        >
            {isReceive ? (
                <div className="w-full min-w-0 rounded-card border border-border-light bg-white p-ds-md shadow-sm sm:p-ds-lg">
                    {typeof onBackFromReceive === 'function' ? (
                        <button
                            type="button"
                            onClick={onBackFromReceive}
                            className="mb-3 inline-flex min-h-10 items-center gap-1 font-montserrat text-sm font-semibold text-[#556C37] hover:underline"
                        >
                            ← Back to home
                        </button>
                    ) : (
                        <Link
                            href={homeHref}
                            className="mb-3 inline-flex min-h-10 items-center gap-1 font-montserrat text-sm font-semibold text-[#556C37] hover:underline"
                        >
                            ← Back to home
                        </Link>
                    )}

                    <h1 className="font-montserrat text-3xl font-semibold tracking-tight text-heading">
                        How would you like to receive your meal plan?
                    </h1>
                    <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-body sm:text-base">
                        Choose between fresh daily preparation delivered to your door or self-prepared recipes at
                        home.
                    </p>
                    <FulfillmentOptionCards
                        deliveryUrl={deliveryUrl}
                        className="mt-ds-lg"
                        initialSelected={initialFulfillmentSelected}
                        canAccessPartnerKitchen={canAccessPartnerKitchen}
                        onContinue={
                            typeof onFulfillmentContinue === 'function' ? onFulfillmentContinue : undefined
                        }
                    />
                </div>
            ) : (
                <div className="flex w-full min-w-0 flex-col gap-ds-md">
                    <section
                        className="rounded-card border border-[#556C37]/30 bg-white p-ds-md shadow-sm sm:p-ds-lg"
                        aria-labelledby="app-home-greeting"
                    >
                        <div className="flex flex-col gap-ds-md md:flex-row md:items-end md:justify-between md:gap-ds-lg">
                            <div className="min-w-0 flex-1">
                                <h1
                                    id="app-home-greeting"
                                    className="m-0 text-3xl font-semibold tracking-tight text-heading sm:text-4xl"
                                    style={PLAYFAIR}
                                >
                                    {`Welcome back${customerName ? `, ${customerName}` : ''}`}
                                </h1>
                                <p className="mt-ds-sm max-w-2xl font-body text-sm leading-relaxed text-body sm:text-base">
                                    Looking forward to crafting your meals!
                                </p>

                                {profile ? (
                                    <div className="mt-ds-md flex flex-wrap gap-ds-sm">
                                        <TargetPill
                                            label="Daily calories"
                                            value={dailyCaloriesLabel != null ? String(dailyCaloriesLabel) : '—'}
                                        />
                                        <TargetPill
                                            label="Macro style"
                                            value={macroStyleLabel(profile.macroSplitStyle)}
                                        />
                                    </div>
                                ) : null}

                                {showChooseMeals ? (
                                    <div className="mt-ds-md">
                                        <p className="m-0 max-w-2xl font-body text-sm leading-relaxed text-body">
                                            Your meal plan is ready.
                                        </p>
                                        {showMealDeadline ? (
                                            <p className="mt-ds-sm max-w-2xl font-body text-caption leading-snug tracking-wide text-form-label uppercase sm:text-xs">
                                                Please submit your choices prior to end of day Friday
                                                {chooseByFridayLabel ? (
                                                    <>
                                                        ,{' '}
                                                        <span className="font-semibold text-body">
                                                            {chooseByFridayLabel}
                                                        </span>
                                                    </>
                                                ) : null}
                                                , or our system will automatically choose the meals for your kind
                                                self!
                                            </p>
                                        ) : null}
                                    </div>
                                ) : null}
                            </div>

                            {showChooseMeals ? (
                                <Button
                                    type="button"
                                    label="Choose your meals"
                                    variant="primary"
                                    onClick={onChooseMeals}
                                    className="w-full min-w-[200px] uppercase tracking-[0.08em] md:w-auto md:shrink-0"
                                />
                            ) : null}
                        </div>
                    </section>

                    <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2">
                        <article className="flex min-w-0 flex-col rounded-card border-2 border-[#556C37] bg-[#556C37]/5 p-ds-md shadow-sm sm:p-ds-lg">
                            <div className="flex items-start gap-ds-sm">
                                <FeatureIcon Icon={IconShield} />
                                <div className="min-w-0">
                                    <h2 className="m-0 font-montserrat text-base font-semibold tracking-tight text-heading">
                                        Non-Toxic Kitchen Guide
                                    </h2>
                                    <p className="mt-ds-sm font-body text-sm leading-relaxed text-body">
                                        Audit your kitchen tools and discover which items may be leaching harmful
                                        chemicals into your food.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-ds-md">
                                <Button
                                    type="button"
                                    label="Take the Quiz"
                                    variant="reversed"
                                    size="sm"
                                    disabled={preview}
                                    className="w-full sm:w-auto"
                                    onClick={() => {
                                        if (!preview) {
                                            router.visit(KITCHEN_GUIDE_HREF);
                                        }
                                    }}
                                />
                            </div>
                        </article>

                        <article className="flex min-w-0 flex-col rounded-card border border-border-light bg-white p-ds-md shadow-sm sm:p-ds-lg">
                            <div className="flex items-start gap-ds-sm">
                                <FeatureIcon Icon={IconTag} />
                                <div className="min-w-0">
                                    <h2 className="m-0 font-montserrat text-base font-semibold tracking-tight text-heading">
                                        Ingredient Scanner
                                    </h2>
                                    <p className="mt-ds-sm font-body text-sm leading-relaxed text-body">
                                        Instantly identify harmful additives and verify food quality with our
                                        smart scanner.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-ds-md">
                                <Button
                                    type="button"
                                    label="Open Scanner"
                                    variant="reversed"
                                    size="sm"
                                    disabled={preview}
                                    className="w-full sm:w-auto"
                                    onClick={() => {
                                        if (!preview) {
                                            router.visit(SCANNER_HREF);
                                        }
                                    }}
                                />
                            </div>
                        </article>

                        <article className="flex min-w-0 flex-col gap-ds-sm rounded-card border border-border-light bg-surface-soft p-ds-md sm:flex-row sm:items-center sm:justify-between sm:p-ds-lg md:col-span-2">
                            <div className="flex min-w-0 items-start gap-ds-sm">
                                <FeatureIcon Icon={IconHeart} muted />
                                <div className="min-w-0">
                                    <h2 className="m-0 font-montserrat text-base font-semibold tracking-tight text-form-label">
                                        Health Tracking
                                    </h2>
                                    <p className="mt-ds-sm font-body text-sm leading-relaxed text-form-label">
                                        Monitor inflammation markers and track your wellness journey with detailed
                                        insights.
                                    </p>
                                </div>
                            </div>
                            <CategoryBadge label="Coming Soon" className="self-start sm:self-center" />
                        </article>
                    </div>
                </div>
            )}
        </CustomerInertiaShell>
    );
}

/**
 * @param {object} props
 * @param {string} [props.homeUrl]
 * @param {string} [props.profileUrl]
 * @param {string} [props.shopUrl]
 * @param {string} [props.mealPlanSummaryUrl]
 * @param {string} [props.cartUrl]
 * @param {string} [props.deliveryUrl]
 * @param {string} [props.fulfillmentUrl]
 * @param {string} [props.consultationUrl]
 * @param {string} [props.consultationEditUrl]
 * @param {string} [props.chooseByFridayLabel]
 * @param {{ craftKey?: string; weekDuration?: number; submittedAt?: string; fulfillmentChoice?: 'diy' | 'partner_kitchen' | null } | null} [props.craftPlan]
 * @param {boolean} [props.showPlanReady]
 * @param {boolean} [props.canAccessPartnerKitchen]
 */
export default function Home({
    customerName,
    profile,
    homeUrl = '/app',
    profileUrl = '/app/profile',
    shopUrl = '/app/shop',
    mealPlanSummaryUrl = '/app/meal-plan',
    cartUrl = '/app/cart',
    deliveryUrl = '/checkout/delivery',
    fulfillmentUrl = '/checkout/fulfillment',
    consultationUrl = '/consultation/crafted-for-you',
    consultationEditUrl = '/consultation/crafted-for-you/edit',
    craftPlan = null,
    chooseByFridayLabel = '',
    showPlanReady = true,
    canAccessPartnerKitchen = false,
}) {
    /** @type {['welcome' | 'receive', import('react').Dispatch<import('react').SetStateAction<'welcome' | 'receive'>>]} */
    const [mode, setMode] = useState(/** @type {'welcome' | 'receive'} */ ('welcome'));

    return (
        <WelcomeBackInner
            customerName={customerName}
            profile={profile}
            mode={mode}
            deliveryUrl={deliveryUrl}
            fulfillmentUrl={fulfillmentUrl}
            homeUrl={homeUrl}
            profileUrl={profileUrl}
            shopUrl={shopUrl}
            mealPlanSummaryUrl={mealPlanSummaryUrl}
            cartUrl={cartUrl}
            chooseByFridayLabel={chooseByFridayLabel}
            fulfillmentChoice={craftPlan?.fulfillmentChoice ?? null}
            showPlanReady={showPlanReady}
            canAccessPartnerKitchen={canAccessPartnerKitchen}
            onChooseMeals={() => setMode('receive')}
            onBackFromReceive={() => setMode('welcome')}
            onFulfillmentContinue={(choice) => {
                if (choice === 'partner_kitchen' && !canAccessPartnerKitchen) {
                    return;
                }

                const separator = consultationUrl.includes('?') ? '&' : '?';
                window.location.assign(
                    `${consultationUrl}${separator}receive=1&fulfillment=${encodeURIComponent(choice)}`,
                );
            }}
        />
    );
}
