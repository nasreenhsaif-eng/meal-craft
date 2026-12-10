/**
 * Storybook canvas matching production: full-width page, no phone bezel.
 *
 * @param {{ children: import('react').ReactNode; className?: string }} props
 */
export function MobileStoryViewport({ children, className = '' }) {
    return (
        <div
            className={['flex min-h-dvh w-full flex-col bg-white font-sans text-heading', className]
                .join(' ')
                .trim()}
        >
            {children}
        </div>
    );
}

export default MobileStoryViewport;
