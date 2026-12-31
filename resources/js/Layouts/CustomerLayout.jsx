import { Link, usePage } from '@inertiajs/react';
import MealCraftLogo from '../Components/Atoms/Logo/MealCraftLogo.jsx';
import { IconCart } from '../Components/Atoms/SvgIcons.jsx';
import CustomerOnboardingPhoneFrame from '../Components/Molecules/Customer/CustomerOnboardingPhoneFrame.jsx';

/**
 * Cart highlight follows the Inertia URL. The marketing landing mounts this
 * layout outside Inertia, where usePage throws and blanks the page.
 *
 * @param {string} cartUrl
 * @returns {boolean}
 */
function useCartActive(cartUrl) {
    try {
        const pageUrl = String(usePage().url ?? '');

        return pageUrl === cartUrl || pageUrl.startsWith(`${cartUrl}?`) || pageUrl.startsWith(`${cartUrl}/`);
    } catch {
        return false;
    }
}

/**
 * @returns {string | null}
 */
function useFlashError() {
    try {
        const error = usePage().props?.flash?.error;

        return typeof error === 'string' && error.trim() !== '' ? error : null;
    } catch {
        return null;
    }
}

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.children
 * @param {string} [props.customerName]
 * @param {string} [props.cartUrl]
 * @param {import('react').ReactNode} [props.footerNav]
 * @param {'default' | 'onboarding'} [props.layoutVariant]
 * @param {'app' | 'auth'} [props.frameVariant]
 * @param {boolean} [props.embedded] Fill a parent slot (landing / marketing) instead of the full-page shell.
 * @param {(() => void) | null} [props.onBack]
 * @param {string} [props.backAriaLabel]
 */
export default function CustomerLayout({
    children,
    customerName: _customerName = '',
    cartUrl = '/app/cart',
    footerNav = null,
    layoutVariant = 'default',
    frameVariant,
    embedded = false,
    onBack = null,
    backAriaLabel = 'Go back',
}) {
    const isOnboarding = layoutVariant === 'onboarding';
    const resolvedFrameVariant = frameVariant ?? (isOnboarding ? 'auth' : 'app');
    const hasFooterNav = footerNav != null;
    const cartActive = useCartActive(cartUrl);
    const flashError = useFlashError();
    const flashErrorBanner = flashError ? (
        <div
            role="alert"
            className="mb-3 rounded-[12px] border border-[#C44F5D]/40 bg-[#C44F5D]/10 px-4 py-3 font-montserrat text-sm font-semibold text-[#7A2F38]"
        >
            {flashError}
        </div>
    ) : null;
    const cartClassName = [
        'inline-flex h-10 shrink-0 items-center justify-end gap-1.5 font-montserrat text-sm font-semibold transition-colors',
        cartActive ? 'text-[#5A6B44]' : 'text-body hover:text-heading',
    ].join(' ');
    const cartContents = (
        <>
            <IconCart className="shrink-0" />
            Cart
        </>
    );

    const header = (
        <header className="w-full shrink-0 bg-white px-1 pb-2 pt-1" aria-label="Meal Craft">
            <div className="grid w-full grid-cols-[2.5rem_1fr_minmax(4.5rem,auto)] items-center gap-x-2">
                {typeof onBack === 'function' ? (
                    <button
                        type="button"
                        onClick={onBack}
                        aria-label={backAriaLabel}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-base leading-none text-heading outline-none transition [-webkit-tap-highlight-color:transparent] hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2"
                    >
                        ←
                    </button>
                ) : (
                    <span className="block h-10 w-10" aria-hidden="true" />
                )}
                <div className="flex min-w-0 justify-center">
                    <MealCraftLogo
                        variant="minimal"
                        width={108}
                        alt="Meal Craft"
                        className="h-auto max-w-full"
                    />
                </div>
                {embedded ? (
                    <span className={cartClassName} aria-current={cartActive ? 'page' : undefined}>
                        {cartContents}
                    </span>
                ) : (
                    <Link href={cartUrl} className={cartClassName} aria-current={cartActive ? 'page' : undefined}>
                        {cartContents}
                    </Link>
                )}
            </div>
        </header>
    );

    if (isOnboarding) {
        return (
            <CustomerOnboardingPhoneFrame embedded={embedded} variant={resolvedFrameVariant}>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white pb-4">
                    {flashErrorBanner}
                    {children}
                </div>
            </CustomerOnboardingPhoneFrame>
        );
    }

    return (
        <CustomerOnboardingPhoneFrame embedded={embedded} variant={resolvedFrameVariant}>
            <div className="relative flex h-full min-h-0 w-full flex-1 flex-col bg-white font-sans text-heading">
                {header}
                <main
                    className={[
                        'mx-auto min-h-0 w-full flex-1 overflow-y-auto overscroll-contain bg-white px-1 py-4',
                        // Six-tab customer nav is taller; keep list rows clear of the overlay.
                        hasFooterNav ? 'pb-32' : 'pb-4',
                    ]
                        .join(' ')
                        .trim()}
                >
                    {flashErrorBanner}
                    {children}
                </main>
                {footerNav}
            </div>
        </CustomerOnboardingPhoneFrame>
    );
}
