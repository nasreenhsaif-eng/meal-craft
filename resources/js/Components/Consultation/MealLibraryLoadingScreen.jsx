import { useEffect, useState } from 'react';
import MealCraftLogo from '../Atoms/Logo/MealCraftLogo.jsx';

export const MEAL_LIBRARY_LOADING_COPY = 'Loading your meal library with adapted portions…';

/**
 * Dedicated first screen while adapted portions load — looping simple seal, no meal list.
 *
 * @param {object} props
 * @param {() => void} [props.onBack]
 * @param {string} [props.className]
 */
export default function MealLibraryLoadingScreen({ onBack, className = '' }) {
    const [reduceMotion, setReduceMotion] = useState(false);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => setReduceMotion(media.matches);

        sync();
        media.addEventListener('change', sync);

        return () => media.removeEventListener('change', sync);
    }, []);

    return (
        <section
            className={[
                'flex min-h-[100dvh] w-full flex-col bg-white px-6',
                className,
            ]
                .join(' ')
                .trim()}
            role="status"
            aria-live="polite"
            aria-busy="true"
            aria-label={MEAL_LIBRARY_LOADING_COPY}
        >
            {typeof onBack === 'function' ? (
                <header className="shrink-0 pt-3">
                    <button
                        type="button"
                        onClick={onBack}
                        aria-label="Go back"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-base leading-none text-heading outline-none transition [-webkit-tap-highlight-color:transparent] hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
                    >
                        ←
                    </button>
                </header>
            ) : (
                <div className="h-10 shrink-0 pt-3" aria-hidden />
            )}

            <div className="flex flex-1 flex-col items-center justify-center gap-6 pb-16">
                <MealCraftLogo
                    variant={reduceMotion ? 'seal-md' : 'minimal-animated'}
                    width={168}
                    loop={!reduceMotion}
                    alt=""
                    className="h-auto shrink-0"
                />
                <p className="max-w-[18rem] text-center font-montserrat text-sm font-semibold leading-snug text-brand-primary-aa sm:text-base">
                    {MEAL_LIBRARY_LOADING_COPY}
                </p>
            </div>
        </section>
    );
}
