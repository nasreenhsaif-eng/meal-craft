import MealCraftLogo from '../Components/Atoms/Logo/MealCraftLogo.jsx';
import { FOOTER_MEAL_PLAN_NAMES, PUBLIC_SITE_SHELL } from './publicSiteNav.js';

/**
 * @param {object} props
 * @param {'landing' | 'page'} [props.variant]
 * @param {(href: string) => void} [props.onNavigateHash]
 */
export default function PublicSiteFooter({ variant = 'page', onNavigateHash }) {
    /**
     * @param {string} hash
     * @param {string} label
     */
    function footerLink(hash, label) {
        if (variant === 'landing') {
            return (
                <button type="button" onClick={() => onNavigateHash?.(hash)} className="hover:text-white">
                    {label}
                </button>
            );
        }

        return (
            <a href={`/${hash}`} className="hover:text-white">
                {label}
            </a>
        );
    }

    return (
        <footer className="bg-surface-dark px-4 py-12 text-white sm:px-5 sm:py-16">
            <div className={`${PUBLIC_SITE_SHELL} grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]`}>
                <div className="min-w-0">
                    <div className="w-full max-w-[10rem]">
                        <MealCraftLogo
                            variant="vertical-marketing"
                            width="100%"
                            alt="Meal Craft"
                            className="h-auto w-full max-w-full"
                        />
                    </div>
                </div>
                <div className="min-w-0">
                    <h2 className="font-montserrat text-base font-bold">Meal Plans</h2>
                    <ul className="mt-4 space-y-2 text-sm text-white/70">
                        {FOOTER_MEAL_PLAN_NAMES.map((name) => (
                            <li key={name}>{footerLink('#meal-plans', name)}</li>
                        ))}
                    </ul>
                </div>
                <div className="min-w-0">
                    <h2 className="font-montserrat text-base font-bold">Company</h2>
                    <ul className="mt-4 space-y-2 text-sm text-white/70">
                        <li>{footerLink('#philosophy', 'Philosophy')}</li>
                        <li>{footerLink('#blog', 'Blog')}</li>
                        <li>{footerLink('#contact', 'Contact')}</li>
                    </ul>
                </div>
            </div>
            <p className="mx-auto mt-12 max-w-[1100px] border-t border-white/10 px-1 pt-6 text-center text-xs leading-relaxed text-white/50 sm:text-sm">
                © 2026 Meal Craft. All rights reserved. | Zero tolerance for harmful additives.
            </p>
        </footer>
    );
}
