const TONES = {
    neutral: 'border-border-light bg-surface-soft text-form-label',
    brand: 'border-brand-primary-aa/30 bg-brand-primary/10 text-brand-primary-aa',
    accent: 'border-brand-accent/30 bg-brand-accent/10 text-brand-accent',
    warning: 'border-brand-secondary-text/40 bg-white text-brand-secondary-text',
    error: 'border-status-error/40 bg-white text-status-error',
    success: 'border-brand-primary-aa/30 bg-brand-primary/10 text-brand-primary-aa',
};

/**
 * Generic AA pill. Semantic tones use canonical text tokens on light washes.
 *
 * @param {{
 *   tone?: 'neutral' | 'brand' | 'accent' | 'warning' | 'error' | 'success';
 *   className?: string;
 *   children?: import('react').ReactNode;
 * }} props
 */
export default function Badge({ tone = 'neutral', className = '', children, ...props }) {
    const toneClass = TONES[tone] ?? TONES.neutral;

    return (
        <span
            className={[
                'inline-flex items-center rounded-full border px-3 py-1',
                'font-montserrat text-[11px] font-bold uppercase tracking-wide leading-none whitespace-nowrap',
                toneClass,
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            {...props}
        >
            {children}
        </span>
    );
}
