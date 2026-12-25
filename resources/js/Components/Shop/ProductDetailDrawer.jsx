import AffiliateOutboundLink from './AffiliateOutboundLink.jsx';
import { fallbackProductLinks, resolveProductLink } from './shopRegion.js';
import Modal from '../Molecules/Modal/Modal.jsx';
import Badge from '../Atoms/Badge/Badge.jsx';

const DISCLOSURE =
    'Meal Craft may earn a commission if you buy through these links. As an Amazon Associate, Meal Craft earns from qualifying purchases. Outbound links open in a new browser tab.';

/**
 * @param {object} props
 * @param {object | null} props.product
 * @param {string} props.region
 * @param {() => void} props.onClose
 */
export default function ProductDetailDrawer({ product, region, onClose }) {
    const primary = product ? resolveProductLink(product, region) : null;
    const fallbacks = product ? fallbackProductLinks(product.links, primary) : [];
    const madeWith = Array.isArray(product?.made_with_tags) ? product.made_with_tags : [];
    const freeFrom = Array.isArray(product?.free_from_tags) ? product.free_from_tags : [];
    const materials = Array.isArray(product?.ingredients_or_materials) ? product.ingredients_or_materials : [];

    return (
        <Modal
            open={Boolean(product)}
            onClose={onClose}
            labelledBy="shop-product-drawer-title"
            closeLabel="Close product details"
            placement="sheet"
            size="xl"
            header={
                product ? (
                    <div className="min-w-0">
                        <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-brand-accent">
                            {product.brand_name}
                        </p>
                        <h2
                            id="shop-product-drawer-title"
                            className="mt-1 font-montserrat text-2xl font-semibold tracking-tight text-heading"
                        >
                            {product.name}
                        </h2>
                    </div>
                ) : null
            }
        >
            {product?.description ? (
                <p className="font-body text-sm leading-relaxed text-body">{product.description}</p>
            ) : null}

            <section className="mt-5">
                <h3 className="font-montserrat text-sm font-bold uppercase tracking-[0.12em] text-brand-primary-aa">
                    Made With
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                    {(madeWith.length > 0 ? madeWith : materials).map((tag) => (
                        <li key={tag}>
                            <Badge tone="brand">{tag}</Badge>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mt-5">
                <h3 className="font-montserrat text-sm font-bold uppercase tracking-[0.12em] text-status-error">
                    Free From
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                    {freeFrom.map((tag) => (
                        <li key={tag}>
                            <Badge tone="error">{tag}</Badge>
                        </li>
                    ))}
                </ul>
            </section>

            <div className="mt-6 flex flex-col gap-3">
                {primary ? (
                    <AffiliateOutboundLink
                        href={primary.affiliate_url}
                        label={primary.cta_label}
                        className="inline-flex min-h-11 items-center justify-center rounded-[12px] bg-brand-primary-aa px-4 py-2 font-montserrat text-sm font-bold uppercase tracking-wider text-white hover:bg-brand-primary-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-aa focus-visible:ring-offset-2"
                    />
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
                                className="inline-flex min-h-10 items-center justify-center rounded-card border border-[#2F4C9B]/30 px-4 py-2 font-montserrat text-xs font-bold uppercase tracking-wider text-[#2F4C9B] hover:bg-[#2F4C9B]/5"
                            />
                        ))}
                    </div>
                ) : null}
            </div>

            <p className="mt-5 font-body text-xs leading-relaxed text-body">{DISCLOSURE}</p>
        </Modal>
    );
}
