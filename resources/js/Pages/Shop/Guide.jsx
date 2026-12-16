import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ProductDetailDrawer from '../../Components/Shop/ProductDetailDrawer.jsx';
import { readStoredShopRegion, writeStoredShopRegion } from '../../Components/Shop/shopRegion.js';
import ShopPublicShell from '../../Layouts/ShopPublicShell.jsx';

/**
 * @param {object} props
 * @param {object} props.guide
 * @param {Array<object>} [props.products]
 * @param {Array<{ code: string, label: string }>} [props.regions]
 * @param {string} [props.selectedRegion]
 * @param {string} [props.shopUrl]
 */
export default function ShopGuide({
    guide,
    products = [],
    regions = [],
    selectedRegion = 'GLOBAL',
    shopUrl = '/shop',
}) {
    const [region, setRegion] = useState(selectedRegion);
    const [activeProduct, setActiveProduct] = useState(null);

    useEffect(() => {
        setRegion(readStoredShopRegion(selectedRegion));
    }, [selectedRegion]);

    return (
        <ShopPublicShell shopUrl={shopUrl}>
            <Link href={shopUrl} className="font-montserrat text-sm font-semibold text-[#6E8C47] hover:underline">
                Back to shop
            </Link>
            <article className="mt-4 rounded-[16px] border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
                <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-[#8F55A8]">
                    {String(guide.pillar ?? '').replace('_', ' ')}
                </p>
                <h1 className="mt-2 font-montserrat text-3xl font-semibold tracking-tight text-heading">{guide.title}</h1>
                <p className="mt-3 font-body text-base leading-relaxed text-body">{guide.summary}</p>

                <label className="mt-5 flex max-w-xs flex-col gap-1 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body">
                    Region
                    <select
                        value={region}
                        onChange={(event) => {
                            const next = event.target.value;
                            setRegion(next);
                            writeStoredShopRegion(next);
                        }}
                        className="min-h-11 rounded-[12px] border border-gray-200 bg-white px-3 font-body text-sm text-heading"
                    >
                        {regions.map((option) => (
                            <option key={option.code} value={option.code}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>

                <div
                    className="prose mt-6 max-w-none font-body text-sm leading-relaxed text-body [&_h2]:font-montserrat [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-heading"
                    dangerouslySetInnerHTML={{ __html: guide.content_html ?? '' }}
                />

                {Array.isArray(guide.comparison_matrix) && guide.comparison_matrix.length > 0 ? (
                    <div className="mt-6 overflow-x-auto">
                        <table className="w-full min-w-[32rem] border-collapse text-left">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="px-3 py-2 font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-[#C44F5D]">
                                        Avoid
                                    </th>
                                    <th className="px-3 py-2 font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-[#6E8C47]">
                                        Choose
                                    </th>
                                    <th className="px-3 py-2 font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-body">
                                        Why
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {guide.comparison_matrix.map((row) => (
                                    <tr key={`${row.toxic}-${row.safe}`} className="border-b border-gray-100">
                                        <td className="px-3 py-2 font-body text-sm text-heading">{row.toxic}</td>
                                        <td className="px-3 py-2 font-body text-sm text-heading">{row.safe}</td>
                                        <td className="px-3 py-2 font-body text-sm text-body">{row.reason}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : null}
            </article>

            {products.length > 0 ? (
                <section className="mt-6">
                    <h2 className="font-montserrat text-xl font-semibold text-heading">Related clean picks</h2>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {products.map((product) => (
                            <button
                                key={product.id}
                                type="button"
                                onClick={() => setActiveProduct(product)}
                                className="rounded-[16px] border border-gray-200 bg-white p-4 text-left shadow-sm"
                            >
                                <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-[#8F55A8]">
                                    {product.brand_name}
                                </p>
                                <h3 className="mt-1 font-montserrat text-lg font-semibold text-heading">{product.name}</h3>
                            </button>
                        ))}
                    </div>
                </section>
            ) : null}

            <ProductDetailDrawer
                product={activeProduct}
                region={region}
                onClose={() => setActiveProduct(null)}
            />
        </ShopPublicShell>
    );
}
