import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ProductDetailDrawer from '../../Components/Shop/ProductDetailDrawer.jsx';
import ShopProductCard from '../../Components/Shop/ShopProductCard.jsx';
import { readStoredShopRegion, writeStoredShopRegion } from '../../Components/Shop/shopRegion.js';
import PublicSiteLayout from '../../Layouts/PublicSiteLayout.jsx';

const SERIF = { fontFamily: '"Playfair Display", Georgia, serif' };

/**
 * @param {object} props
 * @param {object} props.guide
 * @param {Array<object>} [props.products]
 * @param {Array<{ code: string, label: string }>} [props.regions]
 * @param {string} [props.selectedRegion]
 * @param {string} [props.shopUrl]
 * @param {string} [props.scannerUrl]
 */
export default function ShopGuide({
    guide,
    products = [],
    regions = [],
    selectedRegion = 'GLOBAL',
    shopUrl = '/shop',
    scannerUrl = '/shop/scanner',
}) {
    const [region, setRegion] = useState(selectedRegion);
    const [activeProduct, setActiveProduct] = useState(null);
    const readingTime = Number(guide.reading_time_minutes) > 0 ? Number(guide.reading_time_minutes) : 4;
    const labelReading = guide.label_reading ?? {};
    const selectedRegionLabel = regions.find((option) => option.code === region)?.label ?? 'Global';

    useEffect(() => {
        setRegion(readStoredShopRegion(selectedRegion));
    }, [selectedRegion]);

    return (
        <div className="flex flex-col gap-12">
            <p>
                <Link
                    href={shopUrl}
                    className="font-montserrat text-sm font-semibold text-[#6E8C47] hover:text-[#5d783c]"
                >
                    ← Back to shop
                </Link>
            </p>

            <section className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
                <div className="flex flex-col justify-center rounded-2xl bg-[#6E8C47]/10 p-8">
                    <div className="flex flex-wrap items-center gap-3">
                        <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-[#8F55A8]">
                            {guide.pillar_label ?? String(guide.pillar ?? '').replaceAll('_', ' ')}
                        </p>
                        <span className="rounded-full bg-white/80 px-3 py-1 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-[#6E8C47]">
                            {readingTime} min read
                        </span>
                    </div>
                    <h1
                        className="mt-4 text-4xl font-semibold tracking-tight text-heading sm:text-5xl"
                        style={SERIF}
                    >
                        {guide.title}
                    </h1>
                    <p className="mt-4 max-w-xl font-body text-base leading-relaxed text-body sm:text-lg">
                        {guide.summary}
                    </p>
                </div>
                {guide.hero_image_url ? (
                    <img
                        src={guide.hero_image_url}
                        alt=""
                        className="aspect-[4/3] h-full w-full rounded-2xl object-cover"
                    />
                ) : (
                    <div className="aspect-[4/3] rounded-2xl bg-[#6E8C47]/10" />
                )}
            </section>

            <article
                className="max-w-3xl font-body text-base leading-8 text-body [&_h2]:mt-8 [&_h2]:font-montserrat [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-heading [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: guide.content_html ?? '' }}
            />

            <aside className="rounded-2xl bg-[#6E8C47]/10 p-6 sm:p-8">
                <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-[#8F55A8]">
                    Check a label now
                </p>
                <p className="mt-3 max-w-2xl font-body text-base leading-relaxed text-body">
                    Photograph the ingredient panel or type a barcode. The Meal Craft scanner translates the label and flags every Avoid item in this guide.
                </p>
                <Link
                    href={scannerUrl}
                    className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#6E8C47] px-5 py-2 font-montserrat text-sm font-semibold text-white hover:bg-[#5d783c]"
                >
                    Open the scanner
                </Link>
            </aside>

            <section aria-labelledby="label-reading-heading" className="flex flex-col gap-5">
                <h2 id="label-reading-heading" className="font-montserrat text-2xl font-semibold text-heading">
                    How to Read the Label
                </h2>
                <div className="grid gap-4 md:grid-cols-3">
                    <article className="rounded-2xl border border-[#C44F5D]/20 bg-[#C44F5D]/5 p-5">
                        <p className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#C44F5D]">
                            What to Avoid
                        </p>
                        <p className="mt-3 font-body text-sm leading-relaxed text-body">
                            {labelReading.avoid}
                        </p>
                    </article>
                    <article className="rounded-2xl border border-[#6E8C47]/20 bg-[#6E8C47]/10 p-5">
                        <p className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#6E8C47]">
                            What to Look For
                        </p>
                        <p className="mt-3 font-body text-sm leading-relaxed text-body">
                            {labelReading.look_for}
                        </p>
                    </article>
                    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                        <p className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-[#8F55A8]">
                            Scanner Tip
                        </p>
                        <p className="mt-3 font-body text-sm leading-relaxed text-body">
                            {labelReading.scanner_tip}
                        </p>
                        <Link
                            href={scannerUrl}
                            className="mt-4 inline-flex font-montserrat text-sm font-semibold text-[#6E8C47] hover:text-[#5d783c]"
                        >
                            Scan a label →
                        </Link>
                    </article>
                </div>
            </section>

            {Array.isArray(guide.comparison_matrix) && guide.comparison_matrix.length > 0 ? (
                <section aria-labelledby="comparison-heading" className="flex flex-col gap-5">
                    <div>
                        <h2 id="comparison-heading" className="font-montserrat text-2xl font-semibold text-heading">
                            Avoid vs. Choose vs. Why
                        </h2>
                        <p className="mt-2 max-w-2xl font-body text-sm leading-relaxed text-body">
                            The Meal Craft Standard, mapped as the swaps that matter on a label.
                        </p>
                    </div>
                    <div className="overflow-x-auto rounded-2xl border border-gray-200">
                        <table className="w-full min-w-[40rem] border-collapse text-left">
                            <thead>
                                <tr className="border-b border-gray-200 bg-[#F6F6F4]">
                                    <th className="px-4 py-3 font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-[#C44F5D]">
                                        Avoid
                                    </th>
                                    <th className="px-4 py-3 font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-[#6E8C47]">
                                        Choose
                                    </th>
                                    <th className="px-4 py-3 font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-body">
                                        Why
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {guide.comparison_matrix.map((row) => (
                                    <tr key={`${row.toxic}-${row.safe}`} className="border-b border-gray-100 last:border-b-0">
                                        <td className="px-4 py-4 align-top">
                                            <span className="inline-flex rounded-full bg-[#C44F5D]/10 px-3 py-1 font-body text-sm font-medium text-[#C44F5D]">
                                                {row.toxic}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 align-top">
                                            <span className="inline-flex rounded-full bg-[#6E8C47]/10 px-3 py-1 font-body text-sm font-medium text-[#6E8C47]">
                                                {row.safe}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 align-top font-body text-sm leading-relaxed text-body">
                                            {row.reason}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            ) : null}

            {products.length > 0 ? (
                <section aria-labelledby="related-picks-heading" className="flex flex-col gap-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <h2 id="related-picks-heading" className="font-montserrat text-2xl font-semibold text-heading">
                            Related clean picks
                        </h2>
                        <label className="flex w-full max-w-xs flex-col gap-1 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body">
                            Region ({selectedRegionLabel})
                            <select
                                value={region}
                                onChange={(event) => {
                                    const next = event.target.value;
                                    setRegion(next);
                                    writeStoredShopRegion(next);
                                }}
                                className="min-h-11 rounded-[12px] border border-gray-200 bg-white px-3 font-body text-sm font-normal normal-case tracking-normal text-heading"
                            >
                                {regions.map((option) => (
                                    <option key={option.code} value={option.code}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {products.map((product) => (
                            <ShopProductCard
                                key={product.id}
                                product={product}
                                region={region}
                                onOpen={setActiveProduct}
                            />
                        ))}
                    </div>
                </section>
            ) : null}

            <ProductDetailDrawer
                product={activeProduct}
                region={region}
                onClose={() => setActiveProduct(null)}
            />
        </div>
    );
}

ShopGuide.layout = PublicSiteLayout;
