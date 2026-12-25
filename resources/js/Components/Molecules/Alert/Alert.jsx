const TONES = {
    info: {
        role: 'status',
        className: 'border-brand-primary-aa/30 bg-brand-primary/10 text-brand-primary-aa',
    },
    warning: {
        role: 'status',
        className: 'border-brand-secondary-text/40 bg-white text-brand-secondary-text',
    },
    error: {
        role: 'alert',
        className: 'border-status-error/40 bg-white text-status-error',
    },
};

/**
 * Notice banner. Errors use `role="alert"`; info and warning use `role="status"`.
 *
 * @param {{
 *   tone?: 'info' | 'warning' | 'error';
 *   title?: string;
 *   className?: string;
 *   children?: import('react').ReactNode;
 * }} props
 */
export default function Alert({ tone = 'info', title, className = '', children, ...props }) {
    const config = TONES[tone] ?? TONES.info;

    return (
        <div
            role={config.role}
            className={[
                'rounded-card border px-ds-md py-ds-sm font-body text-sm leading-relaxed',
                config.className,
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            {...props}
        >
            {title ? <p className="font-montserrat text-sm font-bold">{title}</p> : null}
            {children ? <div className={title ? 'mt-1' : ''}>{children}</div> : null}
        </div>
    );
}
