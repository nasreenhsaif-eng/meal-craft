import { useCallback, useEffect, useState } from 'react';
import LiveCameraScanner from '../../Components/Shop/LiveCameraScanner.jsx';
import ProductDetailDrawer from '../../Components/Shop/ProductDetailDrawer.jsx';
import {
    DESKTOP_UPLOAD_VISIBILITY_CLASS,
    LIVE_CAMERA_VISIBILITY_CLASS,
    MOBILE_UPLOAD_VISIBILITY_CLASS,
} from '../../Components/Shop/scannerCamera.js';
import { readStoredShopRegion, writeStoredShopRegion } from '../../Components/Shop/shopRegion.js';
import PublicSiteLayout from '../../Layouts/PublicSiteLayout.jsx';
import { resolveCsrfToken, resolveXsrfHeaderToken } from '../../lib/csrfToken.js';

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

/**
 * @param {object} props
 * @param {string} props.barcode
 * @param {(value: string) => void} props.setBarcode
 * @param {(file: File | null) => void} props.setImage
 * @param {File | null} props.image
 * @param {boolean} props.busy
 * @param {(event: import('react').FormEvent<HTMLFormElement>) => void} props.onSubmit
 */
function ScannerUploadForm({ barcode, setBarcode, setImage, image, busy, onSubmit }) {
    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body">
                Barcode
                <input
                    value={barcode}
                    onChange={(event) => {
                        setBarcode(event.target.value);
                        setImage(null);
                    }}
                    inputMode="numeric"
                    className="min-h-11 rounded-[12px] border border-gray-200 px-3 font-body text-sm text-heading"
                    placeholder="0123456789012"
                />
            </label>

            <label className="flex flex-col gap-1 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body">
                Upload photo
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                        setImage(event.target.files?.[0] ?? null);
                        setBarcode('');
                    }}
                    className="font-body text-sm"
                />
            </label>

            {image ? (
                <p className="font-body text-sm text-body">Selected: {image.name}</p>
            ) : null}

            <button
                type="submit"
                disabled={busy || (barcode.trim() === '' && image == null)}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-[12px] bg-[#6E8C47] px-4 font-montserrat text-sm font-bold uppercase tracking-wider text-white disabled:opacity-50 sm:w-auto"
            >
                {busy ? 'Scanning…' : 'Analyze'}
            </button>
        </form>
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
    shopUrl = '/shop',
    analyzeUrl = '/api/scanner/analyze',
}) {
    const [region, setRegion] = useState(selectedRegion);
    const [barcode, setBarcode] = useState('');
    const [image, setImage] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const [activeProduct, setActiveProduct] = useState(null);

    useEffect(() => {
        setRegion(readStoredShopRegion(selectedRegion));
    }, [selectedRegion]);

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

    const verdict = result ? VERDICT_STYLES[result.verdict] ?? VERDICT_STYLES.caution : null;

    const uploadFormProps = {
        barcode,
        setBarcode,
        setImage,
        image,
        busy,
        onSubmit: submitManual,
    };

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
                <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-[#8F55A8]">
                    AI toxicity scanner
                </p>
                <h1 className="font-montserrat text-3xl font-semibold tracking-tight text-heading">
                    Scan a label or barcode
                </h1>
                <p className="max-w-2xl font-body text-sm leading-relaxed text-body">
                    On a phone, start the rear camera to scan a barcode or capture a label — or upload a photo /
                    type a barcode. On desktop, upload a photo or enter a barcode. Live camera stays off until you
                    tap start, and it never runs on desktop.
                </p>
            </div>

                <label className="mt-6 flex max-w-xs flex-col gap-1 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-body">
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

                <section
                    className={`mt-6 ${LIVE_CAMERA_VISIBILITY_CLASS}`}
                    data-scanner-section="live-camera"
                    aria-label="Live camera scanner"
                >
                    <h2 className="font-montserrat text-sm font-bold uppercase tracking-wider text-heading">
                        Live camera scanner
                    </h2>
                    <div className="mt-3">
                        <LiveCameraScanner
                            disabled={busy}
                            onBarcode={handleLiveBarcode}
                            onCapture={handleCapture}
                        />
                    </div>
                </section>

                <section
                    className={`mt-8 ${MOBILE_UPLOAD_VISIBILITY_CLASS}`}
                    data-scanner-section="mobile-upload"
                    aria-label="Upload photo / barcode"
                >
                    <h2 className="font-montserrat text-sm font-bold uppercase tracking-wider text-heading">
                        Upload photo / barcode
                    </h2>
                    <div className="mt-3">
                        <ScannerUploadForm {...uploadFormProps} />
                    </div>
                </section>

                <section
                    className={`mt-8 ${DESKTOP_UPLOAD_VISIBILITY_CLASS}`}
                    data-scanner-section="desktop-upload"
                    aria-label="Upload photo / barcode"
                >
                    <h2 className="font-montserrat text-sm font-bold uppercase tracking-wider text-heading">
                        Upload photo / barcode
                    </h2>
                    <div className="mt-3">
                        <ScannerUploadForm {...uploadFormProps} />
                    </div>
                </section>

                {busy ? <p className="mt-4 font-body text-sm text-body">Scanning…</p> : null}

                {error ? <p className="mt-4 font-body text-sm text-[#C44F5D]">{error}</p> : null}

                {result && verdict ? (
                    <section className="mt-8 border-t border-gray-100 pt-6">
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

            <ProductDetailDrawer
                product={activeProduct}
                region={region}
                onClose={() => setActiveProduct(null)}
            />
        </div>
    );
}

ShopScanner.layout = PublicSiteLayout;
