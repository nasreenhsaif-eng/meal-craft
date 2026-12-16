import AffiliateOutboundLink from './AffiliateOutboundLink.jsx';
import { resolveProductLink } from './shopRegion.js';

/**
 * @param {object} props
 * @param {object} props.product
 * @param {string} props.region
 * @param {(product: object) => void} props.onOpen
 */
export default function ShopProductCard({ product, region, onOpen }) {
    const link = resolveProductLink(product, region);

    return (
        <article
            id={product.slug ? `product-${product.slug}` : undefined}
            className="flex h-full scroll-mt-28 flex-col overflow-visible rounded-[16px] border border-gray-200 bg-white p-5 shadow-sm"
        >
            <button type="button" onClick={() => onOpen(product)} className="text-left">
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt=""
                        className="h-40 w-full rounded-[12px] object-cover"
                    />
                ) : (
                    <div className="flex h-40 items-center justify-center rounded-[12px] bg-[#6E8C47]/10 font-montserrat text-sm font-semibold text-[#6E8C47]">
                        {product.brand_name}
                    </div>
                )}
                <p className="mt-3 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-[#8F55A8]">
                    {product.brand_name}
                </p>
                <h3 className="mt-1 font-montserrat text-lg font-semibold text-heading">{product.name}</h3>
            </button>
            <div className="mt-auto flex shrink-0 pt-4">
                {link ? (
                    <AffiliateOutboundLink
                        href={link.affiliate_url}
                        label={link.cta_label}
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-[12px] bg-[#6E8C47] px-4 py-2 font-montserrat text-sm font-bold uppercase tracking-wider text-white hover:bg-[#5d783c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2"
                    />
                ) : null}
            </div>
        </article>
    );
}
