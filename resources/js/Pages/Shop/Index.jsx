import { Link, router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import AffiliateOutboundLink from '../../Components/Shop/AffiliateOutboundLink.jsx';
import ProductDetailDrawer from '../../Components/Shop/ProductDetailDrawer.jsx';
import {
    readStoredShopRegion,
    resolveProductLink,
    writeStoredShopRegion,
} from '../../Components/Shop/shopRegion.js';
import ShopPublicShell from '../../Layouts/ShopPublicShell.jsx';

/**
 * @param {object} props
 * @param {Array<object>} [props.guides]
 * @param {Array<object>} [props.products]
 * @param {Array<{ slug: string, label: string }>} [props.categories]
 * @param {Array<{ code: string, label: string }>} [props.regions]
 * @param {string} [props.selectedRegion]
 * @param {string} [props.selectedCategory]
 */
export default function ShopIndex({
    guides = [],
    products = [],
    categories = [],
    regions = [],
    selectedRegion = 'GLOBAL',
    selectedCategory = 'ingredients',
}) {
    const [region, setRegion] = useState(selectedRegion);
    const [activeProduct, setActiveProduct] = useState(null);

    useEffect(() => {
        const stored = readStoredShopRegion(selectedRegion);
        setRegion(stored);
    }, [selectedRegion]);

    const visibleProducts = useMemo(() => products, [products]);
    const selectedCategoryLabel =
        categories.find((category) => category.slug === selectedCategory)?.label ?? 'Pantry & Ingredients';

    const changeRegion = (nextRegion) => {
        setRegion(nextRegion);
        writeStoredShopRegion(nextRegion);
        router.get(
            '/shop',
            { region: nextRegion, category: selectedCategory },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const changeCategory = (slug) => {
        router.get(
            '/shop',
            { region, category: slug },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    return (
        <ShopPublicShell>
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-4 rounded-[16px] border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-[#8F55A8]">
                            Public shop
                        </p>
                        <h1 className="mt-1 font-montserrat text-3xl font-semibold tracking-tight text-heading">
                            Meal Craft Shop
                        </h1>
                    </div>
                    <label className="flex flex-col gap-1 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body">
                        Region
                        <select
                            value={region}
                            onChange={(event) => changeRegion(event.target.value)}
                            className="min-h-11 rounded-[12px] border border-gray-200 bg-white px-3 font-body text-sm text-heading"
                        >
                            {regions.map((option) => (
                                <option key={option.code} value={option.code}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Shop categories">
                    {categories.map((category) => {
                        const selected = category.slug === selectedCategory;

                        return (
                            <button
                                key={category.slug}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                onClick={() => changeCategory(category.slug)}
                                className={[
                                    'shrink-0 rounded-full px-4 py-2 font-montserrat text-xs font-bold uppercase tracking-wider',
                                    selected
                                        ? 'bg-[#6E8C47] text-white'
                                        : 'bg-white text-heading ring-1 ring-gray-200',
                                ].join(' ')}
                            >
                                {category.label}
                            </button>
                        );
                    })}
                </div>

                {guides.length > 0 ? (
                    <section aria-labelledby="shop-guides-heading">
                        <h2 id="shop-guides-heading" className="font-montserrat text-xl font-semibold text-heading">
                            Editorial guide
                        </h2>
                        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {guides.map((guide) => (
                                <Link
                                    key={guide.slug}
                                    href={guide.href}
                                    className="rounded-[16px] border border-gray-200 bg-white p-4 shadow-sm"
                                >
                                    <p className="font-montserrat text-[10px] font-bold uppercase tracking-[0.14em] text-[#8F55A8]">
                                        {guide.pillar.replace('_', ' ')}
                                    </p>
                                    <h3 className="mt-2 font-montserrat text-lg font-semibold text-heading">{guide.title}</h3>
                                    <p className="mt-2 font-body text-sm leading-relaxed text-body">{guide.summary}</p>
                                </Link>
                            ))}
                        </div>
                    </section>
                ) : null}

                <section aria-labelledby="shop-products-heading">
                    <h2 id="shop-products-heading" className="font-montserrat text-xl font-semibold text-heading">
                        {selectedCategoryLabel}
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {visibleProducts.map((product) => {
                            const link = resolveProductLink(product, region);

                            return (
                                <article
                                    key={product.id}
                                    className="flex flex-col rounded-[16px] border border-gray-200 bg-white p-4 shadow-sm"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setActiveProduct(product)}
                                        className="text-left"
                                    >
                                        <div className="flex h-32 items-center justify-center rounded-[12px] bg-[#6E8C47]/10 font-montserrat text-sm font-semibold text-[#6E8C47]">
                                            {product.brand_name}
                                        </div>
                                        <p className="mt-3 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-[#8F55A8]">
                                            {product.brand_name}
                                        </p>
                                        <h3 className="mt-1 font-montserrat text-lg font-semibold text-heading">
                                            {product.name}
                                        </h3>
                                    </button>
                                    <div className="mt-4">
                                        {link ? (
                                            <AffiliateOutboundLink href={link.affiliate_url} label={link.cta_label} />
                                        ) : null}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
            </div>

            <ProductDetailDrawer
                product={activeProduct}
                region={region}
                onClose={() => setActiveProduct(null)}
            />
        </ShopPublicShell>
    );
}
