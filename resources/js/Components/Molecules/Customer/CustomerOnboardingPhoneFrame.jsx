/**
 * Shared customer / auth shell.
 *
 * `app` — customer app, shop, recipes, consultation, checkout: wide page, no phone chrome.
 * `auth` — login, join, OTP, onboarding: readable form column (`max-w-[28rem]` ≡ Tailwind `max-w-md`;
 *          this theme sets `--spacing-md` to 16px so `max-w-md` cannot be used).
 * Phone chrome (`storybook`, `embedded`, or `variant="phone"`) is Storybook / landing preview only.
 *
 * @param {{
 *   children: import('react').ReactNode;
 *   className?: string;
 *   storybook?: boolean;
 *   embedded?: boolean;
 *   variant?: 'app' | 'auth' | 'phone';
 * }} props
 */
export const CUSTOMER_APP_FRAME_CLASS =
    'relative mx-auto flex h-full min-h-0 w-full max-w-5xl flex-col px-4 sm:px-6 lg:px-8';

export const CUSTOMER_AUTH_FRAME_CLASS =
    'relative mx-auto flex min-h-dvh w-full max-w-[28rem] flex-col px-4 sm:px-6 max-sm:rounded-none max-sm:border-0 max-sm:shadow-none';

export default function CustomerOnboardingPhoneFrame({
    children,
    className = '',
    storybook = false,
    embedded = false,
    variant = 'app',
}) {
    const usePhoneChrome = embedded || storybook || variant === 'phone';

    if (embedded) {
        return (
            <div
                className={[
                    'relative flex h-full min-h-0 w-full flex-col overflow-clip',
                    'rounded-[36px] border border-gray-200 bg-white shadow-lg',
                    // Extra top inset so the header logo clears the rounded chrome.
                    'px-3 pb-3 pt-8 font-sans text-heading [color-scheme:light]',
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

    if (usePhoneChrome) {
        return (
            <div
                className={[
                    'flex min-h-dvh w-full flex-col items-center justify-start bg-white p-0 font-sans text-heading',
                    className,
                ]
                    .join(' ')
                    .trim()}
                data-customer-onboarding-root={storybook ? undefined : ''}
                data-storybook-onboarding-root={storybook ? '' : undefined}
            >
                <div
                    className={[
                        'relative mx-auto flex h-[min(844px,100dvh)] w-full max-w-[430px] flex-col overflow-clip',
                        'rounded-[36px] border border-gray-200 bg-white shadow-lg',
                        // On real small phones, fill the viewport without device chrome.
                        'max-[429px]:h-dvh max-[429px]:max-h-dvh max-[429px]:rounded-none max-[429px]:border-0 max-[429px]:shadow-none',
                        // Desktop chrome: room under the top radius. Real phones: safe-area + padding.
                        'px-3 pb-3 pt-8 [color-scheme:light]',
                        'max-[429px]:px-3 max-[429px]:pb-3 max-[429px]:pt-[max(2rem,env(safe-area-inset-top))]',
                    ].join(' ')}
                    data-customer-onboarding-frame={storybook ? undefined : ''}
                    data-storybook-onboarding-frame={storybook ? '' : undefined}
                >
                    {children}
                </div>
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
                data-customer-onboarding-root=""
            >
                <div className={CUSTOMER_AUTH_FRAME_CLASS} data-customer-onboarding-frame="auth">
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
            data-customer-onboarding-root=""
        >
            <div className={CUSTOMER_APP_FRAME_CLASS} data-customer-onboarding-frame="app">
                {children}
            </div>
        </div>
    );
}
