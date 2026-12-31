import { isValidElement } from 'react';
import { resolveInertiaLayoutChild } from '../lib/resolveInertiaLayoutChild.js';
import PublicSiteFooter from './PublicSiteFooter.jsx';
import PublicSiteHeader from './PublicSiteHeader.jsx';
import { PUBLIC_SITE_SHELL } from './publicSiteNav.js';

/**
 * @param {import('react').ReactElement | Record<string, unknown> | unknown} pageOrProps
 * @param {string} key
 * @returns {boolean}
 */
function layoutFlag(pageOrProps, key) {
    if (pageOrProps === null || typeof pageOrProps !== 'object' || isValidElement(pageOrProps)) {
        return false;
    }

    return Boolean(/** @type {Record<string, unknown>} */ (pageOrProps)[key]);
}

/**
 * Single full-page public chrome for /shop, guides, and /shop/scanner.
 *
 * @param {import('react').ReactElement | { children?: import('react').ReactNode, hideFooterOnMobile?: boolean, scannerSurface?: boolean }} pageOrProps
 */
export default function PublicSiteLayout(pageOrProps) {
    const children = resolveInertiaLayoutChild(pageOrProps);
    const hideFooterOnMobile = layoutFlag(pageOrProps, 'hideFooterOnMobile');
    const scannerSurface = layoutFlag(pageOrProps, 'scannerSurface');

    return (
        <div
            className={[
                'min-h-screen w-full min-w-0 max-w-full overflow-x-clip font-body text-heading',
                scannerSurface ? 'bg-[#F8F9F6]' : 'bg-white',
            ].join(' ')}
        >
            <PublicSiteHeader variant="page" />
            <main
                className={[
                    PUBLIC_SITE_SHELL,
                    scannerSurface
                        ? 'px-4 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-10 lg:px-10'
                        : 'px-4 py-8 sm:px-5 sm:py-12 lg:px-10',
                ].join(' ')}
            >
                {children}
            </main>
            <div className={hideFooterOnMobile ? 'hidden md:block' : undefined}>
                <PublicSiteFooter variant="page" />
            </div>
        </div>
    );
}
