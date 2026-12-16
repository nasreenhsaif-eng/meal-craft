import { useEffect } from 'react';
import AffiliateOutboundLink from './AffiliateOutboundLink.jsx';
import { fallbackProductLinks, resolveProductLink } from './shopRegion.js';

const DISCLOSURE =
    'Meal Craft may earn a commission if you buy through these links. As an Amazon Associate, Meal Craft earns from qualifying purchases. Outbound links open in a new browser tab.';

/**
 * @param {object} props
 * @param {object | null} props.product
 * @param {string} props.region
 * @param {() => void} props.onClose
 */
export default function ProductDetailDrawer({ product, region, onClose }) {
    useEffect(() => {
        if (!product) {
            return undefined;
        }

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [product, onClose]);

    if (!product) {
        return null;
    }

    const primary = resolveProductLink(product, region);
    const fallbacks = fallbackProductLinks(product.links, primary);
    const madeWith = Array.isArray(product.made_with_tags) ? product.made_with_tags : [];
    const freeFrom = Array.isArray(product.free_from_tags) ? product.free_from_tags : [];
    const materials = Array.isArray(product.ingredients_or_materials) ? product.ingredients_or_materials : [];

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-6">
            <button
                type="button"
                className="absolute inset-0 cursor-default"
                aria-label="Close product details"
                onClick={onClose}
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="shop-product-drawer-title"
                className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[20px] sm:p-6"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-[#8F55A8]">
                            {product.brand_name}
                        </p>
                        <h2
                            id="shop-product-drawer-title"
                            className="mt-1 font-montserrat text-2xl font-semibold tracking-tight text-heading"
                        >
                            {product.name}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full px-3 py-1 font-montserrat text-sm font-semibold text-body hover:bg-gray-100"
                    >
                        Close
                    </button>
                </div>

                {product.description ? (
                    <p className="mt-3 font-body text-sm leading-relaxed text-body">{product.description}</p>
                ) : null}

                <section className="mt-5">
                    <h3 className="font-montserrat text-sm font-bold uppercase tracking-[0.12em] text-[#6E8C47]">
                        Made With
                    </h3>
                    <ul className="mt-2 flex flex-wrap gap-2">
                        {(madeWith.length > 0 ? madeWith : materials).map((tag) => (
                            <li
                                key={tag}
                                className="rounded-full bg-[#6E8C47]/10 px-3 py-1 font-body text-xs font-medium text-[#6E8C47]"
                            >
                                {tag}
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="mt-5">
                    <h3 className="font-montserrat text-sm font-bold uppercase tracking-[0.12em] text-[#C44F5D]">
                        Free From
                    </h3>
                    <ul className="mt-2 flex flex-wrap gap-2">
                        {freeFrom.map((tag) => (
                            <li
                                key={tag}
                                className="rounded-full bg-[#C44F5D]/10 px-3 py-1 font-body text-xs font-medium text-[#C44F5D]"
                            >
                                {tag}
                            </li>
                        ))}
                    </ul>
                </section>

                <div className="mt-6 flex flex-col gap-3">
                    {primary ? (
                        <AffiliateOutboundLink href={primary.affiliate_url} label={primary.cta_label} />
                    ) : (
                        <p className="font-body text-sm text-body">No merchant link is available for this region yet.</p>
                    )}
                    {fallbacks.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body">
                                Other merchants
                            </p>
                            {fallbacks.map((link) => (
                                <AffiliateOutboundLink
                                    key={link.id}
                                    href={link.affiliate_url}
                                    label={`${link.cta_label} · ${link.region_code}`}
                                    className="inline-flex min-h-10 items-center justify-center rounded-[12px] border border-[#2F4C9B]/30 px-4 py-2 font-montserrat text-xs font-bold uppercase tracking-wider text-[#2F4C9B] hover:bg-[#2F4C9B]/5"
                                />
                            ))}
                        </div>
                    ) : null}
                </div>

                <p className="mt-5 font-body text-xs leading-relaxed text-body">{DISCLOSURE}</p>
            </div>
        </div>
    );
}
