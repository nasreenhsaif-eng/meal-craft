/**
 * Empty collection placeholder with optional icon, copy, and CTA slot.
 *
 * @param {{
 *   icon?: import('react').ReactNode;
 *   title: string;
 *   description?: string;
 *   action?: import('react').ReactNode;
 *   className?: string;
 * }} props
 */
export default function EmptyState({ icon, title, description, action, className = '' }) {
    return (
        <div
            className={[
                'flex flex-col items-center rounded-card border border-border-light bg-white px-ds-lg py-ds-lg text-center shadow-sm',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
        >
            {icon ? (
                <div className="mb-ds-md text-brand-primary-aa" aria-hidden="true">
                    {icon}
                </div>
            ) : null}
            <h3 className="font-montserrat text-lg font-bold text-heading">{title}</h3>
            {description ? <p className="mt-ds-sm max-w-md font-body text-sm text-body">{description}</p> : null}
            {action ? <div className="mt-ds-md">{action}</div> : null}
        </div>
    );
}
