const BASE =
    'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-card ' +
    'border border-border-light bg-white shadow-sm ' +
    'text-heading transition-colors ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-aa focus-visible:ring-offset-2';

const INTENT = {
    default: {
        hoverText: 'hover:text-brand-primary-aa',
    },
    danger: {
        hoverText: 'hover:text-status-error',
    },
};

/**
 * Icon-only rounded-square control (matches segmented toggles + card chrome). Accessible name via `ariaLabel`.
 *
 * @param {{
 *   icon: import('react').ReactNode;
 *   ariaLabel: string;
 *   intent?: 'default' | 'danger';
 *   onClick?: () => void;
 *   disabled?: boolean;
 *   className?: string;
 *   type?: 'button' | 'submit' | 'reset';
 * }} props
 */
export default function RoundIconButton({
    icon,
    ariaLabel,
    intent = 'default',
    onClick,
    disabled = false,
    className = '',
    type = 'button',
    ...props
}) {
    const intentConfig = INTENT[intent] ?? INTENT.default;

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            aria-label={ariaLabel}
            className={[
                BASE,
                'hover:bg-surface-soft hover:border-border-light',
                intentConfig.hoverText,
                'active:scale-[0.98]',
                'disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-border-light disabled:hover:text-heading',
                className,
            ].join(' ')}
            {...props}
        >
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center [&_svg]:h-5 [&_svg]:w-5 [&_svg]:text-current">
                {icon}
            </span>
        </button>
    );
}
