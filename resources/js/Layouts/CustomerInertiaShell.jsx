import CustomerLayout from './CustomerLayout.jsx';

/**
 * @param {{
 *   children: import('react').ReactNode;
 *   customerName?: string;
 *   cartUrl?: string;
 *   footerNav?: import('react').ReactNode;
 *   layoutVariant?: 'default' | 'onboarding';
 *   frameVariant?: 'app' | 'auth' | 'phone';
 *   embedded?: boolean;
 *   onBack?: (() => void) | null;
 *   backAriaLabel?: string;
 * }} props
 */
export default function CustomerInertiaShell({
    children,
    customerName = '',
    cartUrl = '/app/cart',
    footerNav = null,
    layoutVariant = 'default',
    frameVariant,
    embedded = false,
    onBack = null,
    backAriaLabel = 'Go back',
}) {
    return (
        <CustomerLayout
            customerName={customerName}
            cartUrl={cartUrl}
            footerNav={footerNav}
            layoutVariant={layoutVariant}
            frameVariant={frameVariant}
            embedded={embedded}
            onBack={onBack}
            backAriaLabel={backAriaLabel}
        >
            {children}
        </CustomerLayout>
    );
}
