import { Link, router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import ProductDetailDrawer from '../../Components/Shop/ProductDetailDrawer.jsx';
import ShopProductCard from '../../Components/Shop/ShopProductCard.jsx';
import {
    readStoredShopRegion,
    writeStoredShopRegion,
} from '../../Components/Shop/shopRegion.js';
import PublicSiteLayout from '../../Layouts/PublicSiteLayout.jsx';

/**
 * @param {string} slug
 * @param {string} region
 * @returns {string}
 */
function shopCategoryHref(slug, region) {
    const params = new URLSearchParams();

    if (slug !== 'all') {
        params.set('category', slug);
    }

    if (region && region !== 'GLOBAL') {
        params.set('region', region);
    }

    const query = params.toString();

    return query === '' ? '/shop' : `/shop?${query}`;
}

/**
 * @param {object} props
 * @param {{ eyebrow?: string, title?: string, summary?: string, href?: string, cta_label?: string, secondary_href?: string|null, secondary_cta_label?: string|null }} [props.editorial]
 * @param {Array<object>} [props.products]
 * @param {Array<{ slug: string, label: string }>} [props.categories]
 * @param {Array<{ code: string, label: string }>} [props.regions]
 * @param {string} [props.selectedRegion]
 * @param {string} [props.selectedCategory]
 */
export default function ShopIndex({
    editorial = null,
    products = [],
    categories = [],
    regions = [],
    selectedRegion = 'GLOBAL',
    selectedCategory = 'all',
}) {
    const [region, setRegion] = useState(selectedRegion);
    const [activeProduct, setActiveProduct] = useState(null);

    useEffect(() => {
        const stored = readStoredShopRegion(selectedRegion);
        setRegion(stored);
    }, [selectedRegion]);

    useEffect(() => {
        const id = window.location.hash.replace('#', '');

        if (id === '') {
            return;
        }

        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, [products, selectedCategory]);

    function exploreCategories(event) {
        event.preventDefault();
        const desktop = window.matchMedia('(min-width: 768px)').matches;
        const targetId = desktop ? 'shop-categories' : 'shop-categories-mobile';
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const visibleProducts = useMemo(() => products, [products]);
    const selectedCategoryLabel =
        categories.find((category) => category.slug === selectedCategory)?.label ?? 'Shop All';
    const selectedRegionLabel = regions.find((option) => option.code === region)?.label ?? 'Global';

    const changeRegion = (nextRegion) => {
        setRegion(nextRegion);
        writeStoredShopRegion(nextRegion);
        router.get(
            '/shop',
            { region: nextRegion, category: selectedCategory },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const categoryLinkClassName = (slug) => {
        const selected = slug === selectedCategory;

        return [
            'whitespace-nowrap font-montserrat text-sm transition-colors',
            selected ? 'font-semibold text-[#6E8C47]' : 'font-medium text-heading hover:text-[#6E8C47]',
        ].join(' ');
    };

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
                <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-[#8F55A8]">
                    Shop
                </p>
                <h1 className="font-montserrat text-3xl font-semibold tracking-tight text-heading sm:text-4xl">
                    Meal Craft Shop
                </h1>
                <p className="max-w-2xl font-body text-sm leading-relaxed text-body sm:text-base">
                    Editorial guides and affiliate-backed swaps, grouped by how you cook, supplement, and live.
                </p>
            </div>

            <nav
                id="shop-categories-mobile"
                className="-mx-4 flex scroll-mt-28 gap-5 overflow-x-auto px-4 pb-1 md:hidden"
                aria-label="Shop categories"
            >
                {categories.map((category) => (
                    <Link
                        key={category.slug}
                        href={shopCategoryHref(category.slug, region)}
                        preserveScroll
                        preserveState
                        replace
                        aria-current={category.slug === selectedCategory ? 'page' : undefined}
                        className={categoryLinkClassName(category.slug)}
                    >
                        {category.label}
                    </Link>
                ))}
            </nav>

            <div className="flex flex-col gap-8 md:flex-row md:items-start md:gap-10">
                <aside className="hidden w-60 shrink-0 md:block">
                    <p className="text-xs tracking-widest uppercase text-form-label">Featured</p>
                    <nav id="shop-categories" className="mt-4 flex scroll-mt-28 flex-col gap-3" aria-label="Shop categories">
                        {categories.map((category) => (
                            <Link
                                key={category.slug}
                                href={shopCategoryHref(category.slug, region)}
                                preserveScroll
                                preserveState
                                replace
                                aria-current={category.slug === selectedCategory ? 'page' : undefined}
                                className={categoryLinkClassName(category.slug)}
                            >
                                {category.label}
                            </Link>
                        ))}
                    </nav>
                    <label className="mt-6 flex flex-col gap-2 border-t border-gray-200 pt-5 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body">
                        Region ({selectedRegionLabel})
                        <select
                            value={region}
                            onChange={(event) => changeRegion(event.target.value)}
                            className="min-h-11 rounded-[12px] border border-gray-200 bg-white px-3 font-body text-sm font-normal normal-case tracking-normal text-heading"
                        >
                            {regions.map((option) => (
                                <option key={option.code} value={option.code}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </aside>

                <div className="min-w-0 flex-1">
                    <label className="mb-6 flex flex-col gap-2 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body md:hidden">
                        Region ({selectedRegionLabel})
                        <select
                            value={region}
                            onChange={(event) => changeRegion(event.target.value)}
                            className="min-h-11 rounded-[12px] border border-gray-200 bg-white px-3 font-body text-sm font-normal normal-case tracking-normal text-heading"
                        >
                            {regions.map((option) => (
                                <option key={option.code} value={option.code}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    {editorial ? (
                        <section
                            aria-labelledby="shop-editorial-heading"
                            className="mb-8 grid gap-6 bg-[#6E8C47]/10 rounded-2xl p-8 md:grid-cols-[minmax(0,1.4fr)_auto] md:items-center"
                        >
                            <div className="min-w-0">
                                <p className="text-xs tracking-widest uppercase text-form-label">
                                    {editorial.eyebrow ?? 'Editorial guide'}
                                </p>
                                <h2
                                    id="shop-editorial-heading"
                                    className="mt-3 font-montserrat text-2xl font-semibold tracking-tight text-heading sm:text-3xl"
                                >
                                    {editorial.title}
                                </h2>
                                <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-body sm:text-base">
                                    {editorial.summary}
                                </p>
                            </div>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                {editorial.href ? (
                                    <Link
                                        href={editorial.href}
                                        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#6E8C47] px-5 py-2 text-center font-montserrat text-sm font-semibold text-white hover:bg-[#5d783c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2"
                                    >
                                        {editorial.cta_label ?? 'Read the guide'}
                                    </Link>
                                ) : null}
                                {editorial.secondary_cta_label ? (
                                    <a
                                        href={editorial.secondary_href || '#shop-categories'}
                                        onClick={exploreCategories}
                                        className="inline-flex min-h-11 items-center justify-center rounded-full border border-brand-primary-aa bg-white px-5 py-2 text-center font-montserrat text-sm font-semibold text-brand-primary-aa hover:bg-brand-primary-aa/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-aa focus-visible:ring-offset-2"
                                    >
                                        {editorial.secondary_cta_label}
                                    </a>
                                ) : null}
                            </div>
                        </section>
                    ) : null}

                    <section aria-labelledby="shop-products-heading" className="flex flex-col gap-5">
                        <h2 id="shop-products-heading" className="font-montserrat text-xl font-semibold text-heading">
                            {selectedCategoryLabel}
                        </h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {visibleProducts.map((product) => (
                                <ShopProductCard
                                    key={product.id}
                                    product={product}
                                    region={region}
                                    onOpen={setActiveProduct}
                                />
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            <ProductDetailDrawer
                product={activeProduct}
                region={region}
                onClose={() => setActiveProduct(null)}
            />
        </div>
    );
}

ShopIndex.layout = PublicSiteLayout;
