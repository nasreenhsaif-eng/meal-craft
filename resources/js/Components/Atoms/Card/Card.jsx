const PADDING = {
    none: '',
    sm: 'p-ds-sm',
    md: 'p-ds-md',
    lg: 'p-ds-lg',
};

const ELEVATION = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-2xl',
};

const SURFACE = {
    white: 'bg-white',
    soft: 'bg-surface-soft',
};

/**
 * Canonical surface shell — 12px `rounded-card`, optional padding and elevation.
 *
 * @param {{
 *   as?: keyof JSX.IntrinsicElements;
 *   padding?: 'none' | 'sm' | 'md' | 'lg';
 *   elevation?: 'none' | 'sm' | 'md' | 'lg';
 *   surface?: 'white' | 'soft';
 *   bordered?: boolean;
 *   className?: string;
 *   children?: import('react').ReactNode;
 * }} props
 */
export default function Card({
    as: Component = 'div',
    padding = 'md',
    elevation = 'sm',
    surface = 'white',
    bordered = true,
    className = '',
    children,
    ...props
}) {
    const paddingClass = PADDING[padding] ?? PADDING.md;
    const elevationClass = ELEVATION[elevation] ?? ELEVATION.sm;
    const surfaceClass = SURFACE[surface] ?? SURFACE.white;

    return (
        <Component
            className={[
                'rounded-card',
                surfaceClass,
                bordered ? 'border border-border-light' : '',
                paddingClass,
                elevationClass,
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            {...props}
        >
            {children}
        </Component>
    );
}

/**
 * @param {{ className?: string; children?: import('react').ReactNode }} props
 */
export function CardHeader({ className = '', children, ...props }) {
    return (
        <div className={`flex flex-col gap-ds-sm ${className}`.trim()} {...props}>
            {children}
        </div>
    );
}

/**
 * @param {{ className?: string; children?: import('react').ReactNode }} props
 */
export function CardBody({ className = '', children, ...props }) {
    return (
        <div className={`min-w-0 ${className}`.trim()} {...props}>
            {children}
        </div>
    );
}

/**
 * @param {{ className?: string; children?: import('react').ReactNode }} props
 */
export function CardFooter({ className = '', children, ...props }) {
    return (
        <div className={`mt-ds-md flex items-center gap-ds-sm ${className}`.trim()} {...props}>
            {children}
        </div>
    );
}
