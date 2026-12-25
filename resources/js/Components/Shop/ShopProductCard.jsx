import AffiliateOutboundLink from './AffiliateOutboundLink.jsx';
import { resolveProductLink } from './shopRegion.js';
import Card from '../Atoms/Card/Card.jsx';
import Badge from '../Atoms/Badge/Badge.jsx';

/**
 * Shop grid card. Uses the canonical 12px `rounded-card` radius so product tiles
 * match meal cards, inputs, and buttons.
 *
 * @param {object} props
 * @param {object} props.product
 * @param {string} props.region
 * @param {(product: object) => void} props.onOpen
 */
export default function ShopProductCard({ product, region, onOpen }) {
    const link = resolveProductLink(product, region);

    return (
        <Card
            as="article"
            id={product.slug ? `product-${product.slug}` : undefined}
            padding="md"
            elevation="sm"
            className="flex h-full scroll-mt-28 flex-col overflow-visible"
        >
            <button
                type="button"
                onClick={() => onOpen(product)}
                className="rounded-card text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-aa focus-visible:ring-offset-2"
            >
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt=""
                        className="h-40 w-full rounded-card object-cover"
                    />
                ) : (
                    <div className="flex h-40 items-center justify-center rounded-card bg-brand-primary/10 font-montserrat text-sm font-semibold text-brand-primary-aa">
                        {product.brand_name}
                    </div>
                )}
                <div className="mt-3">
                    <Badge tone="accent">{product.brand_name}</Badge>
                </div>
                <h3 className="mt-1 font-montserrat text-lg font-semibold text-heading">{product.name}</h3>
            </button>
            <div className="mt-auto flex shrink-0 pt-4">
                {link ? (
                    <AffiliateOutboundLink
                        href={link.affiliate_url}
                        label={link.cta_label}
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-card bg-brand-primary-aa px-4 py-2 font-montserrat text-sm font-bold uppercase tracking-wider text-white hover:bg-[color-mix(in_srgb,var(--color-brand-primary-aa)_88%,black)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-aa focus-visible:ring-offset-2"
                    />
                ) : null}
            </div>
        </Card>
    );
}
