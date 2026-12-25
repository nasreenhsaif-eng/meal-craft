import { useState } from 'react';
import { Link } from '@inertiajs/react';
import Button from '../../Components/Atoms/Button/Button.jsx';
import CustomerAppBottomNav from '../../Components/Molecules/Customer/CustomerAppBottomNav.jsx';
import FulfillmentOptionCards from '../../Components/Molecules/Customer/FulfillmentOptionCards.jsx';
import CustomerInertiaShell from '../../Layouts/CustomerInertiaShell.jsx';
import { formatCalorieRange } from '../../meal-craft/dailyTargetsCalculator.js';

/** @type {Array<{ title: string; description: string; ctaHint?: string; ctaHref?: string }>} */
const HOME_FEATURE_TEASERS = [
    {
        title: 'Ingredient Scanner',
        description:
            'Instantly identify harmful additives and verify food quality with our smart scanner.',
        ctaHint: 'Coming soon',
    },
    {
        title: 'Non-Toxic Kitchen Guide',
        description:
            'Audit your kitchen tools and discover which items may be leaching harmful chemicals into your food.',
        ctaHint: 'Take the Quiz ›',
        ctaHref: '/non-toxic-kitchen-guide',
    },
    {
        title: 'Health Tracking',
        description:
            'Monitor inflammation markers and track your wellness journey with detailed insights.',
        ctaHint: 'Coming soon',
    },
];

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
 * @param {boolean} [props.showPlanReady]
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
    showPlanReady = true,
    preview = false,
    initialFulfillmentSelected = '',
}) {
    const isReceive = mode === 'receive';
    const dailyCaloriesLabel = dailyCaloriesDisplay(profile);
    const homeHref = String(homeUrl || '/app').split('?')[0] || '/app';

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
            <div className="w-full min-w-0 rounded-[16px] border border-gray-200 bg-white px-4 py-6 shadow-sm sm:p-8">
                {isReceive ? (
                    typeof onBackFromReceive === 'function' ? (
                        <button
                            type="button"
                            onClick={onBackFromReceive}
                            className="mb-3 inline-flex items-center gap-1 font-montserrat text-sm font-semibold text-[#5A6B44] hover:underline"
                        >
                            ← Back to home
                        </button>
                    ) : (
                        <Link
                            href={homeHref}
                            className="mb-3 inline-flex items-center gap-1 font-montserrat text-sm font-semibold text-[#5A6B44] hover:underline"
                        >
                            ← Back to home
                        </Link>
                    )
                ) : null}

                <h1 className="font-montserrat text-3xl font-semibold tracking-tight text-heading">
                    {isReceive
                        ? 'How would you like to receive your meal plan?'
                        : `Welcome back${customerName ? `, ${customerName}` : ''}`}
                </h1>

                {isReceive ? (
                    <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-body sm:text-base">
                        Choose between fresh daily preparation delivered to your door or self-prepared recipes at
                        home.
                    </p>
                ) : (
                    <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-body sm:text-base">
                        Looking forward to crafting your meals!
                    </p>
                )}

                {!isReceive && profile ? (
                    <dl className="mt-8 grid w-full gap-4 rounded-[12px] bg-surface-soft p-4 text-sm sm:grid-cols-2 sm:p-5">
                        <div className="min-w-0">
                            <dt className="text-body">Daily calories</dt>
                            <dd className="mt-1 text-lg font-semibold text-heading">{dailyCaloriesLabel ?? '—'}</dd>
                        </div>
                        <div className="min-w-0">
                            <dt className="text-body">Macro style</dt>
                            <dd className="mt-1 text-lg font-semibold capitalize text-heading">
                                {profile.macroSplitStyle?.replace('_', ' ')}
                            </dd>
                        </div>
                    </dl>
                ) : null}

                {!isReceive && profile && showPlanReady ? (
                    <div className="mt-6">
                        <p className="max-w-2xl font-body text-sm leading-relaxed text-body sm:text-base">
                            Your meal plan is ready.
                        </p>
                        <p className="mt-2 max-w-2xl font-body text-[11px] leading-snug tracking-wide text-form-label uppercase sm:text-xs">
                            Please submit your choices prior to end of day Friday
                            {chooseByFridayLabel ? (
                                <>
                                    ,{' '}
                                    <span className="font-semibold text-body">{chooseByFridayLabel}</span>
                                </>
                            ) : null}
                            , or our system will automatically choose the meals for your kind self!
                        </p>
                        <div className="mt-6 flex w-full justify-center">
                            <Button
                                type="button"
                                label="Choose your meals"
                                variant="primary"
                                onClick={onChooseMeals}
                                className="min-w-[200px] uppercase tracking-[0.08em]"
                            />
                        </div>
                    </div>
                ) : null}

                {!isReceive ? (
                    <ul className="mt-8 flex w-full min-w-0 flex-col gap-3">
                        {HOME_FEATURE_TEASERS.map((feature) => (
                            <li
                                key={feature.title}
                                className="rounded-[12px] border border-gray-200 bg-surface-soft px-4 py-4 sm:px-5"
                            >
                                <h2 className="font-montserrat text-base font-semibold tracking-tight text-heading">
                                    {feature.title}
                                </h2>
                                <p className="mt-2 font-body text-sm leading-relaxed text-body">
                                    {feature.description}
                                </p>
                                {feature.ctaHref ? (
                                    <Link
                                        href={feature.ctaHref}
                                        className="mt-3 inline-flex font-montserrat text-xs font-bold uppercase tracking-[0.08em] text-[#5A6B44] hover:underline"
                                    >
                                        {feature.ctaHint}
                                    </Link>
                                ) : (
                                    <p className="mt-3 font-montserrat text-xs font-bold uppercase tracking-[0.08em] text-[#5A6B44]">
                                        {feature.ctaHint}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                ) : null}

                {isReceive ? (
                    <FulfillmentOptionCards
                        deliveryUrl={deliveryUrl}
                        className="mt-8"
                        initialSelected={initialFulfillmentSelected}
                        onContinue={
                            typeof onFulfillmentContinue === 'function' ? onFulfillmentContinue : undefined
                        }
                    />
                ) : null}
            </div>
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
 * @param {{ craftKey?: string; weekDuration?: number; submittedAt?: string } | null} [props.craftPlan]
 * @param {boolean} [props.showPlanReady]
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
            showPlanReady={showPlanReady}
            onChooseMeals={() => setMode('receive')}
            onBackFromReceive={() => setMode('welcome')}
            onFulfillmentContinue={(choice) => {
                const separator = consultationUrl.includes('?') ? '&' : '?';
                window.location.assign(
                    `${consultationUrl}${separator}receive=1&fulfillment=${encodeURIComponent(choice)}`,
                );
            }}
        />
    );
}

