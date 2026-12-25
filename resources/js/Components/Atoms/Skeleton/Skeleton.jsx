/**
 * Pulse placeholder block. Compose several to mirror the loaded layout.
 *
 * @param {{
 *   className?: string;
 *   rounded?: 'card' | 'full' | 'none';
 * }} props
 */
export default function Skeleton({ className = '', rounded = 'card', ...props }) {
    const radiusClass =
        rounded === 'full' ? 'rounded-full' : rounded === 'none' ? 'rounded-none' : 'rounded-card';

    return (
        <div
            className={['animate-pulse bg-border-light', radiusClass, className].filter(Boolean).join(' ')}
            aria-hidden="true"
            {...props}
        />
    );
}
