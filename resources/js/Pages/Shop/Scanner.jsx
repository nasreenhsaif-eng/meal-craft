import { useCallback, useEffect, useRef, useState } from 'react';
import LiveCameraScanner from '../../Components/Shop/LiveCameraScanner.jsx';
import ProductDetailDrawer from '../../Components/Shop/ProductDetailDrawer.jsx';
import { LIVE_CAMERA_VISIBILITY_CLASS } from '../../Components/Shop/scannerCamera.js';
import { readStoredShopRegion, writeStoredShopRegion } from '../../Components/Shop/shopRegion.js';
import PublicSiteLayout from '../../Layouts/PublicSiteLayout.jsx';
import { resolveCsrfToken, resolveXsrfHeaderToken } from '../../lib/csrfToken.js';
import { resolveInertiaLayoutChild } from '../../lib/resolveInertiaLayoutChild.js';

const PLAYFAIR = { fontFamily: '"Playfair Display", Georgia, serif' };

const VERDICT_STYLES = {
    clean: { label: 'Clean', color: '#6E8C47' },
    caution: { label: 'Caution', color: '#D8A933' },
    avoid: { label: 'Avoid', color: '#C44F5D' },
};

/**
 * @param {{ matched_term?: string, code_or_identifier?: string|null }} flag
 */
function flagCode(flag) {
    const matched = typeof flag.matched_term === 'string' ? flag.matched_term.trim() : '';

    if (/^e\d{3,4}[a-z]*$/i.test(matched)) {
        return matched.toUpperCase();
    }

    return flag.code_or_identifier || '';
}

function GlobeIcon({ className }) {
    return (
        <svg className={className} width={14} height={14} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.7" />
            <path d="M3.75 12h16.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path
                d="M12 3.75c2.2 2.3 3.3 5.05 3.3 8.25s-1.1 5.95-3.3 8.25c-2.2-2.3-3.3-5.05-3.3-8.25s1.1-5.95 3.3-8.25Z"
                stroke="currentColor"
                strokeWidth="1.7"
            />
        </svg>
    );
}

/**
 * @param {object} props
 * @param {Array<{ code: string, label: string }>} props.regions
 * @param {string} props.region
 * @param {(code: string) => void} props.onChange
 */
function RegionPill({ regions, region, onChange }) {
    const selectedLabel = regions.find((option) => option.code === region)?.label ?? 'Global';

    return (
        <label className="relative inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 font-montserrat text-xs font-semibold text-heading shadow-sm">
            <GlobeIcon className="h-3.5 w-3.5 text-[#556C37]" />
            <span>{selectedLabel}</span>
            <span aria-hidden="true" className="text-[10px] text-body">
                ▾
            </span>
            <select
                value={region}
                onChange={(event) => onChange(event.target.value)}
                aria-label="Region"
                className="absolute inset-0 cursor-pointer opacity-0"
            >
                {regions.map((option) => (
                    <option key={option.code} value={option.code}>
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

/**
 * @param {object} props
 * @param {Array<{ code: string, label: string }>} [props.regions]
 * @param {string} [props.selectedRegion]
 * @param {string} [props.shopUrl]
 * @param {string} [props.analyzeUrl]
 */
export default function ShopScanner({
    regions = [],
    selectedRegion = 'GLOBAL',
    analyzeUrl = '/api/scanner/analyze',
}) {
    const fileInputRef = useRef(null);
    const barcodeInputRef = useRef(null);
    const [region, setRegion] = useState(selectedRegion);
    const [barcode, setBarcode] = useState('');
    const [image, setImage] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const [activeProduct, setActiveProduct] = useState(null);
    const [barcodeOpen, setBarcodeOpen] = useState(false);

    useEffect(() => {
        setRegion(readStoredShopRegion(selectedRegion));
    }, [selectedRegion]);

    useEffect(() => {
        if (barcodeOpen) {
            barcodeInputRef.current?.focus();
        }
    }, [barcodeOpen]);

    const analyze = useCallback(
        async ({ nextBarcode = '', nextImage = null } = {}) => {
            setBusy(true);
            setError('');
            setResult(null);

            const body = new FormData();
            body.append('region', region);

            if (nextImage) {
                body.append('image', nextImage);
            } else {
                body.append('barcode', String(nextBarcode).trim());
            }

            const headers = {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            };
            const csrf = resolveCsrfToken();
            const xsrf = resolveXsrfHeaderToken();

            if (csrf) {
                headers['X-CSRF-TOKEN'] = csrf;
            }

            if (xsrf) {
                headers['X-XSRF-TOKEN'] = xsrf;
            }

            try {
                const response = await fetch(analyzeUrl, {
                    method: 'POST',
                    headers,
                    body,
                    credentials: 'same-origin',
                });
                const payload = await response.json();

                if (!response.ok) {
                    setError(payload.message || payload.errors?.barcode?.[0] || 'The scan could not be completed.');
                    return;
                }

                setResult(payload);
            } catch {
                setError('The scan could not be completed.');
            } finally {
                setBusy(false);
            }
        },
        [analyzeUrl, region],
    );

    const submitManual = async (event) => {
        event.preventDefault();
        await analyze({ nextBarcode: barcode, nextImage: image });
    };

    const handleLiveBarcode = useCallback(
        (value) => {
            setBarcode(value);
            setImage(null);
            analyze({ nextBarcode: value });
        },
        [analyze],
    );

    const handleCapture = useCallback(
        (file) => {
            setImage(file);
            setBarcode('');
            analyze({ nextImage: file });
        },
        [analyze],
    );

    const handleUpload = (file) => {
        if (!file) {
            return;
        }

        setImage(file);
        setBarcode('');
        analyze({ nextImage: file });
    };

    const changeRegion = (next) => {
        setRegion(next);
        writeStoredShopRegion(next);
    };

    const verdict = result ? VERDICT_STYLES[result.verdict] ?? VERDICT_STYLES.caution : null;

    return (
        <div className="mx-auto flex w-full max-w-[32rem] flex-col gap-5 md:max-w-[36rem]">
            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                    <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-[#8F55A8]">
                        AI toxicity scanner
                    </p>
                    <RegionPill regions={regions} region={region} onChange={changeRegion} />
                </div>
                <h1
                    className="text-3xl font-semibold tracking-tight text-heading sm:text-4xl"
                    style={PLAYFAIR}
                >
                    Scan a label or barcode
                </h1>
                <p className="font-body text-sm leading-relaxed text-body">
                    Point at a label or barcode, upload a photo, or type a code.
                </p>
            </div>

            <section
                className={LIVE_CAMERA_VISIBILITY_CLASS}
                data-scanner-section="live-camera"
                aria-label="Live camera scanner"
            >
                <LiveCameraScanner
                    disabled={busy}
                    onBarcode={handleLiveBarcode}
                    onCapture={handleCapture}
                />
            </section>

            <section
                className="flex flex-col gap-3"
                data-scanner-section="upload"
                aria-label="Upload photo or barcode"
            >
                <div className="grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={busy}
                        className="inline-flex min-h-11 items-center justify-center rounded-[12px] border border-gray-200 bg-white px-3 font-montserrat text-sm font-semibold text-heading disabled:opacity-50"
                    >
                        Upload photo
                    </button>
                    <button
                        type="button"
                        onClick={() => setBarcodeOpen((open) => !open)}
                        disabled={busy}
                        aria-expanded={barcodeOpen}
                        className="inline-flex min-h-11 items-center justify-center rounded-[12px] border border-gray-200 bg-white px-3 font-montserrat text-sm font-semibold text-heading disabled:opacity-50"
                    >
                        Enter barcode
                    </button>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(event) => {
                        handleUpload(event.target.files?.[0] ?? null);
                        event.target.value = '';
                    }}
                />

                {image ? (
                    <p className="font-body text-sm text-body">Selected: {image.name}</p>
                ) : null}

                {barcodeOpen ? (
                    <form onSubmit={submitManual} className="flex flex-col gap-2 rounded-2xl border border-gray-200 bg-white p-3">
                        <label className="flex flex-col gap-1 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body">
                            Barcode
                            <input
                                ref={barcodeInputRef}
                                value={barcode}
                                onChange={(event) => {
                                    setBarcode(event.target.value);
                                    setImage(null);
                                }}
                                inputMode="numeric"
                                className="min-h-11 rounded-[12px] border border-gray-200 px-3 font-body text-sm font-normal normal-case tracking-normal text-heading"
                                placeholder="0123456789012"
                            />
                        </label>
                        <button
                            type="submit"
                            disabled={busy || barcode.trim() === ''}
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-[12px] bg-[#556C37] px-4 font-montserrat text-sm font-semibold text-white disabled:opacity-50"
                        >
                            {busy ? 'Scanning…' : 'Analyze'}
                        </button>
                    </form>
                ) : null}
            </section>

            {busy ? <p className="font-body text-sm text-body">Scanning…</p> : null}

            {error ? <p className="font-body text-sm text-[#C44F5D]">{error}</p> : null}

            {result && verdict ? (
                <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                    <div
                        className="inline-flex rounded-full px-4 py-2 font-montserrat text-sm font-bold uppercase tracking-wider text-white"
                        style={{ backgroundColor: verdict.color }}
                    >
                        {verdict.label}
                    </div>
                    <h2 className="mt-3 font-montserrat text-2xl font-semibold text-heading">{result.product_name}</h2>
                    <p className="mt-2 font-body text-sm text-body">{result.extracted_text}</p>

                    {Array.isArray(result.flags) && result.flags.length > 0 ? (
                        <ul className="mt-4 space-y-3">
                            {result.flags.map((flag) => (
                                <li key={flag.canonical_name} className="rounded-[12px] bg-[#C44F5D]/5 p-3">
                                    <p className="font-montserrat text-sm font-semibold text-[#C44F5D]">
                                        {flag.canonical_name}
                                        {flagCode(flag) ? (
                                            <span className="ml-2 font-body text-xs font-semibold uppercase tracking-wider">
                                                {' '}
                                                {flagCode(flag)}
                                            </span>
                                        ) : null}
                                    </p>
                                    <p className="mt-1 font-body text-sm text-body">{flag.reason}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-4 font-body text-sm text-[#6E8C47]">
                            No Meal Craft banned ingredients or materials were found.
                        </p>
                    )}

                    {Array.isArray(result.swaps) && result.swaps.length > 0 ? (
                        <div className="mt-6">
                            <h3 className="font-montserrat text-lg font-semibold text-heading">Clean swaps</h3>
                            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {result.swaps.map((product) => (
                                    <button
                                        key={product.id}
                                        type="button"
                                        onClick={() => setActiveProduct(product)}
                                        className="rounded-[16px] border border-gray-200 p-4 text-left"
                                    >
                                        <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-[#8F55A8]">
                                            {product.brand_name}
                                        </p>
                                        <p className="mt-1 font-montserrat text-base font-semibold text-heading">
                                            {product.name}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </section>
            ) : null}

            <p className="pb-1 text-center font-body text-xs text-body md:hidden">
                Live camera stays off until you tap start.
            </p>

            <ProductDetailDrawer
                product={activeProduct}
                region={region}
                onClose={() => setActiveProduct(null)}
            />
        </div>
    );
}

ShopScanner.layout = (pageOrProps) => (
    <PublicSiteLayout hideFooterOnMobile scannerSurface>
        {resolveInertiaLayoutChild(pageOrProps)}
    </PublicSiteLayout>
);
