import { router } from '@inertiajs/react';
import KitchenAuditQuiz from '../../Components/Shop/KitchenAuditQuiz.jsx';

/**
 * @param {object} props
 * @param {Array<object>} [props.products]
 * @param {string} [props.shopUrl]
 */
export default function KitchenGuide({ products = [], shopUrl = '/shop' }) {
    function goBack() {
        if (typeof document !== 'undefined' && document.referrer) {
            try {
                if (new URL(document.referrer).origin === window.location.origin) {
                    window.history.back();
                    return;
                }
            } catch {
                // Fall through to the shop when the referrer is not a usable URL.
            }
        }

        router.visit(shopUrl);
    }

    return (
        <div className="min-h-screen bg-[#F6F6F4] font-body text-heading">
            <header className="relative flex h-14 items-center bg-[#688744] px-4 text-white sm:h-16">
                <button
                    type="button"
                    onClick={goBack}
                    aria-label="Go back"
                    className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#688744]"
                >
                    <span aria-hidden="true" className="text-lg leading-none">
                        ←
                    </span>
                </button>
                <h1 className="pointer-events-none absolute inset-x-14 text-center font-montserrat text-sm font-semibold text-white sm:text-base">
                    Non-Toxic Kitchen Guide
                </h1>
            </header>
            <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
                <KitchenAuditQuiz products={products} />
            </main>
        </div>
    );
}
