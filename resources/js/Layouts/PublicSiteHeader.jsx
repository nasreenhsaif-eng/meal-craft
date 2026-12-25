import { useEffect, useState } from 'react';
import MealCraftLogo from '../Components/Atoms/Logo/MealCraftLogo.jsx';
import { IconClose, IconMenu, IconPerson } from '../Components/Atoms/SvgIcons.jsx';
import {
    PUBLIC_NAV,
    PUBLIC_SITE_SHELL,
    SHOP_NAV_CATEGORIES,
    isPublicNavActive,
    resolvePublicNavHref,
    shopCategoryHref,
} from './publicSiteNav.js';

/**
 * @param {object} props
 * @param {'landing' | 'page'} [props.variant]
 * @param {string} [props.loginHref]
 * @param {string} [props.shopHref]
 * @param {string} [props.scannerHref]
 * @param {string} [props.activeHref]
 * @param {string} [props.pathname]
 * @param {(href: string) => void} [props.onNavigateHash]
 */
export default function PublicSiteHeader({
    variant = 'page',
    loginHref = '/login',
    shopHref = '/shop',
    scannerHref = '/shop/scanner',
    activeHref = '#top',
    pathname = typeof window === 'undefined' ? '' : window.location.pathname,
    onNavigateHash,
}) {
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    useEffect(() => {
        if (!mobileNavOpen) {
            return undefined;
        }

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileNavOpen(false);
            }
        };

        const onResize = () => {
            if (window.matchMedia('(min-width: 768px)').matches) {
                setMobileNavOpen(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('resize', onResize);

        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('resize', onResize);
        };
    }, [mobileNavOpen]);

    /**
     * @param {typeof PUBLIC_NAV[number]} item
     */
    function itemHref(item) {
        if (item.id === 'shop') {
            return shopHref;
        }

        if (item.id === 'scanner') {
            return scannerHref;
        }

        return resolvePublicNavHref(item, { variant });
    }

    /**
     * @param {typeof PUBLIC_NAV[number]} item
     */
    function itemIsPageLink(item) {
        return Boolean(item.path) || variant === 'page';
    }

    /**
     * @param {typeof PUBLIC_NAV[number]} item
     * @param {'desktop' | 'mobile'} layout
     */
    function navItemClassName(item, layout) {
        const isActive = isPublicNavActive(item, { variant, pathname, activeHash: activeHref });

        if (layout === 'mobile') {
            return [
                'w-full py-3 text-left font-montserrat text-base transition-colors',
                isActive ? 'font-semibold text-brand-primary-aa' : 'font-medium text-body hover:text-heading',
            ].join(' ');
        }

        return [
            'font-montserrat text-sm transition-colors',
            isActive ? 'font-semibold text-brand-primary-aa' : 'font-normal text-body hover:text-heading',
        ].join(' ');
    }

    /**
     * @param {typeof PUBLIC_NAV[number]} item
     */
    function handleHashClick(item) {
        setMobileNavOpen(false);
        onNavigateHash?.(item.hash ?? '#top');
    }

    return (
        <header
            data-landing-header
            className="sticky top-0 z-20 overflow-visible border-b border-border-light bg-white/95 backdrop-blur-sm"
        >
            <div className={`${PUBLIC_SITE_SHELL} flex items-center justify-between gap-2 px-4 py-2 sm:gap-4 sm:px-5 sm:py-2.5`}>
                {variant === 'landing' ? (
                    <a
                        href="#top"
                        className="inline-flex min-w-0 max-w-[min(10.5rem,calc(100vw-9rem))] items-center"
                        aria-label="Meal Craft home"
                        onClick={(event) => {
                            event.preventDefault();
                            handleHashClick({ id: 'home', hash: '#top', label: 'Home' });
                        }}
                    >
                        <MealCraftLogo variant="minimal" width="100%" alt="" className="h-auto w-full" />
                    </a>
                ) : (
                    <a
                        href="/"
                        className="inline-flex min-w-0 max-w-[min(10.5rem,calc(100vw-9rem))] items-center"
                        aria-label="Meal Craft home"
                    >
                        <MealCraftLogo variant="minimal" width="100%" alt="" className="h-auto w-full" />
                    </a>
                )}
                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                    <nav aria-label="Primary" className="hidden items-center gap-4 md:flex lg:gap-6">
                        {PUBLIC_NAV.map((item) => {
                            if (item.id === 'shop') {
                                return (
                                    <div key={item.id} className="group relative">
                                        <a
                                            href={itemHref(item)}
                                            className={navItemClassName(item, 'desktop')}
                                            aria-haspopup="true"
                                        >
                                            {item.label}
                                        </a>
                                        <div className="invisible absolute left-1/2 top-full z-30 w-64 -translate-x-1/2 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                                            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-[0_18px_40px_-24px_rgba(16,24,40,0.45)]">
                                                <p className="text-xs tracking-widest uppercase text-neutral-400">
                                                    Featured
                                                </p>
                                                <nav className="mt-3 flex flex-col gap-2" aria-label="Shop categories">
                                                    {SHOP_NAV_CATEGORIES.map((category) => (
                                                        <a
                                                            key={category.slug}
                                                            href={shopCategoryHref(category.slug)}
                                                            className="font-montserrat text-sm font-medium text-heading transition-colors hover:text-brand-primary-aa"
                                                        >
                                                            {category.label}
                                                        </a>
                                                    ))}
                                                </nav>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            if (itemIsPageLink(item)) {
                                return (
                                    <a
                                        key={item.id}
                                        href={itemHref(item)}
                                        className={navItemClassName(item, 'desktop')}
                                    >
                                        {item.label}
                                    </a>
                                );
                            }

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => handleHashClick(item)}
                                    aria-current={isPublicNavActive(item, { variant, pathname, activeHash: activeHref }) ? 'true' : undefined}
                                    className={navItemClassName(item, 'desktop')}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </nav>
                    <a
                        href={loginHref}
                        aria-label="Log in"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-body transition-colors hover:bg-[#6E8C47]/10 hover:text-brand-primary-aa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2"
                    >
                        <IconPerson />
                    </a>
                    <button
                        type="button"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-body transition-colors hover:bg-[#6E8C47]/10 hover:text-brand-primary-aa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2 md:hidden"
                        aria-expanded={mobileNavOpen}
                        aria-controls="public-mobile-nav"
                        onClick={() => setMobileNavOpen((open) => !open)}
                    >
                        {mobileNavOpen ? <IconClose /> : <IconMenu />}
                        <span className="sr-only">{mobileNavOpen ? 'Close menu' : 'Open menu'}</span>
                    </button>
                </div>
            </div>

            {mobileNavOpen ? (
                <nav
                    id="public-mobile-nav"
                    aria-label="Primary mobile"
                    className="border-t border-border-light bg-white md:hidden"
                >
                    <ul className={`${PUBLIC_SITE_SHELL} flex flex-col px-4 py-2 sm:px-5`}>
                        {PUBLIC_NAV.map((item) => (
                            <li key={item.id}>
                                {item.id === 'shop' ? (
                                    <div className="flex flex-col">
                                        <a href={itemHref(item)} className={navItemClassName(item, 'mobile')}>
                                            {item.label}
                                        </a>
                                        <nav className="mb-2 flex flex-col gap-1 pl-3" aria-label="Shop categories">
                                            {SHOP_NAV_CATEGORIES.map((category) => (
                                                <a
                                                    key={category.slug}
                                                    href={shopCategoryHref(category.slug)}
                                                    className="py-1.5 font-montserrat text-sm text-body hover:text-brand-primary-aa"
                                                >
                                                    {category.label}
                                                </a>
                                            ))}
                                        </nav>
                                    </div>
                                ) : itemIsPageLink(item) ? (
                                    <a href={itemHref(item)} className={navItemClassName(item, 'mobile')}>
                                        {item.label}
                                    </a>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleHashClick(item)}
                                        aria-current={isPublicNavActive(item, { variant, pathname, activeHash: activeHref }) ? 'true' : undefined}
                                        className={navItemClassName(item, 'mobile')}
                                    >
                                        {item.label}
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </nav>
            ) : null}
        </header>
    );
}
