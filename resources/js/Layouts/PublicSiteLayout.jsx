import { resolveInertiaLayoutChild } from '../lib/resolveInertiaLayoutChild.js';
import PublicSiteFooter from './PublicSiteFooter.jsx';
import PublicSiteHeader from './PublicSiteHeader.jsx';
import { PUBLIC_SITE_SHELL } from './publicSiteNav.js';

/**
 * Single full-page public chrome for /shop, guides, and marketing pages.
 *
 * @param {import('react').ReactElement | { children?: import('react').ReactNode }} pageOrProps
 */
export default function PublicSiteLayout(pageOrProps) {
    const children = resolveInertiaLayoutChild(pageOrProps);

    return (
        <div className="min-h-screen w-full min-w-0 max-w-full overflow-x-clip bg-white font-body text-heading">
            <PublicSiteHeader variant="page" />
            <main className={`${PUBLIC_SITE_SHELL} px-4 py-8 sm:px-5 sm:py-12 lg:px-10`}>{children}</main>
            <PublicSiteFooter variant="page" />
        </div>
    );
}
