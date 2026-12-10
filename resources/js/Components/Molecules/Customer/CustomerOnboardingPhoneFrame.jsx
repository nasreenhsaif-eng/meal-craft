/**
 * Shared customer / auth shell — no phone bezel, border, or drop shadow.
 *
 * `app` — customer app, shop, recipes, consultation, checkout: `max-w-5xl`.
 * `auth` — login, join, OTP, onboarding: readable form column (`max-w-[28rem]` ≡ Tailwind `max-w-md`;
 *          this theme sets `--spacing-md` to 16px so `max-w-md` cannot be used).
 *
 * @param {{
 *   children: import('react').ReactNode;
 *   className?: string;
 *   storybook?: boolean;
 *   embedded?: boolean;
 *   variant?: 'app' | 'auth';
 * }} props
 */
export const CUSTOMER_APP_FRAME_CLASS =
    'relative mx-auto flex h-full min-h-0 w-full max-w-5xl flex-col px-4 sm:px-6 lg:px-8';

export const CUSTOMER_AUTH_FRAME_CLASS =
    'relative mx-auto flex w-full max-w-[28rem] flex-1 flex-col justify-center px-4 py-6 sm:px-6';

export default function CustomerOnboardingPhoneFrame({
    children,
    className = '',
    storybook = false,
    embedded = false,
    variant = 'app',
}) {
    if (embedded) {
        return (
            <div
                className={[
                    'relative flex h-full min-h-0 w-full flex-col overflow-clip bg-white font-sans text-heading',
                    className,
                ]
                    .join(' ')
                    .trim()}
                data-customer-onboarding-frame="embedded"
            >
                {children}
            </div>
        );
    }

    if (variant === 'auth') {
        return (
            <div
                className={[
                    'flex min-h-dvh w-full flex-col bg-white p-0 font-sans text-heading',
                    className,
                ]
                    .join(' ')
                    .trim()}
                data-customer-onboarding-root={storybook ? undefined : ''}
                data-storybook-onboarding-root={storybook ? '' : undefined}
            >
                <div
                    className={CUSTOMER_AUTH_FRAME_CLASS}
                    data-customer-onboarding-frame={storybook ? undefined : 'auth'}
                    data-storybook-onboarding-frame={storybook ? '' : undefined}
                >
                    {children}
                </div>
            </div>
        );
    }

    return (
        <div
            className={[
                'flex h-dvh max-h-dvh w-full flex-col overflow-clip bg-white p-0 font-sans text-heading',
                className,
            ]
                .join(' ')
                .trim()}
            data-customer-onboarding-root={storybook ? undefined : ''}
            data-storybook-onboarding-root={storybook ? '' : undefined}
        >
            <div
                className={CUSTOMER_APP_FRAME_CLASS}
                data-customer-onboarding-frame={storybook ? undefined : 'app'}
                data-storybook-onboarding-frame={storybook ? '' : undefined}
            >
                {children}
            </div>
        </div>
    );
}
