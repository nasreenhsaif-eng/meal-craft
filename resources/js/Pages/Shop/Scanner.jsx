import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import Button from '../../Components/Atoms/Button/Button.jsx';
import TextLink from '../../Components/Atoms/TextLink.jsx';
import TextInput from '../../Components/Atoms/TextInput/TextInput.jsx';
import { IconChevronDown, IconGlobe } from '../../Components/Atoms/SvgIcons.jsx';
import LiveCameraScanner from '../../Components/Shop/LiveCameraScanner.jsx';
import ProductDetailDrawer from '../../Components/Shop/ProductDetailDrawer.jsx';
import { LIVE_CAMERA_VISIBILITY_CLASS } from '../../Components/Shop/scannerCamera.js';
import { readStoredShopRegion, writeStoredShopRegion } from '../../Components/Shop/shopRegion.js';
import CustomerAppBottomNav from '../../Components/Molecules/Customer/CustomerAppBottomNav.jsx';
import CustomerInertiaShell from '../../Layouts/CustomerInertiaShell.jsx';
import { resolveCsrfToken, resolveXsrfHeaderToken } from '../../lib/csrfToken.js';
import { resolveInertiaLayoutChild } from '../../lib/resolveInertiaLayoutChild.js';

const VERDICT_STYLES = {
    clean: { label: 'Clean', className: 'bg-brand-primary' },
    caution: { label: 'Caution', className: 'bg-brand-secondary' },
    avoid: { label: 'Avoid', className: 'bg-status-error' },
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
 * @param {Array<{ code: string, label: string }>} props.regions
 * @param {string} props.region
 * @param {(code: string) => void} props.onChange
 */
function RegionPill({ regions, region, onChange }) {
    return (
        <label className="relative inline-flex shrink-0 items-center gap-ds-sm rounded-full border border-border-light bg-white px-ds-sm py-ds-sm font-montserrat text-xs font-semibold text-heading shadow-sm">
            <IconGlobe className="h-3.5 w-3.5 text-brand-primary" />
            <span>{regions.find((option) => option.code === region)?.label ?? 'Global'}</span>
            <IconChevronDown className="h-3.5 w-3.5 text-body" />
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
 * @returns {boolean}
 */
function canNavigateBackInApp() {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return false;
    }

    if (window.history.length <= 1) {
        return false;
    }

    // Inertia visits keep the original document referrer, which is often empty
    // after a first-party load. History still has the previous in-app page.
    if (!document.referrer) {
        return true;
    }

    try {
        return new URL(document.referrer).origin === window.location.origin;
    } catch {
        return false;
    }
}

/**
 * @param {object} props
 * @param {Array<{ code: string, label: string }>} [props.regions]
 * @param {string} [props.selectedRegion]
 * @param {string} [props.shopUrl]
 * @param {string} [props.analyzeUrl]
 * @param {boolean} [props.authenticated]
 * @param {string} [props.customerName]
 * @param {string} [props.homeUrl]
 * @param {string} [props.cartUrl]
 * @param {string} [props.profileUrl]
 * @param {string} [props.appShopUrl]
 * @param {string} [props.favouritesUrl]
 * @param {string} [props.toolsUrl]
 * @param {boolean} [props.preview]
 */
export default function ShopScanner({
    regions = [],
    selectedRegion = 'GLOBAL',
    analyzeUrl = '/api/scanner/analyze',
    authenticated = false,
    customerName = '',
    homeUrl = '/app',
    cartUrl = '/app/cart',
    profileUrl = '/app/profile',
    appShopUrl = '/app/shop',
    favouritesUrl = '/app/favourites',
    toolsUrl = '/app/tools',
    preview = false,
}) {
    const fileInputRef = useRef(null);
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
            document.getElementById('scanner-barcode')?.focus();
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
    const homeHref = String(homeUrl || '/app').split('?')[0] || '/app';

    const goBack = () => {
        if (preview) {
            return;
        }

        if (canNavigateBackInApp()) {
            window.history.back();
            return;
        }

        router.visit(homeHref);
    };

    return (
        <CustomerInertiaShell
            customerName={customerName}
            cartUrl={cartUrl}
            embedded={preview}
            footerNav={
                authenticated ? (
                    <CustomerAppBottomNav
                        activeTab="shop"
                        homeUrl={homeHref}
                        profileUrl={profileUrl}
                        shopUrl={appShopUrl}
                        favouritesUrl={favouritesUrl}
                        toolsUrl={toolsUrl}
                        navigationDisabled={preview}
                    />
                ) : null
            }
        >
        <div className="mx-auto flex w-full max-w-[32rem] flex-col gap-ds-md px-ds-md pb-ds-md md:max-w-[36rem]">
            <TextLink
                href={homeHref}
                className="inline-flex min-h-10 items-center gap-ds-sm self-start text-sm no-underline hover:underline"
                onClick={(event) => {
                    event.preventDefault();
                    goBack();
                }}
            >
                ← Back
            </TextLink>
            <div className="flex flex-col gap-ds-sm">
                <div className="flex items-center justify-between gap-ds-sm">
                    <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-brand-accent">
                        AI toxicity scanner
                    </p>
                    <RegionPill regions={regions} region={region} onChange={changeRegion} />
                </div>
                <h1 className="font-serif text-3xl font-semibold tracking-tight text-heading sm:text-4xl">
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
                className="flex flex-col gap-ds-sm"
                data-scanner-section="upload"
                aria-label="Upload photo or barcode"
            >
                <div className="grid grid-cols-2 gap-ds-sm">
                    <Button
                        variant="reversed"
                        size="sm"
                        className="w-full"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={busy}
                    >
                        Upload photo
                    </Button>
                    <Button
                        variant="reversed"
                        size="sm"
                        className="w-full"
                        onClick={() => setBarcodeOpen((open) => !open)}
                        disabled={busy}
                        aria-expanded={barcodeOpen}
                    >
                        Enter barcode
                    </Button>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Upload photo"
                    tabIndex={-1}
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
                    <form
                        onSubmit={submitManual}
                        className="flex flex-col gap-ds-sm rounded-card border border-border-light bg-white p-ds-md"
                    >
                        <TextInput
                            id="scanner-barcode"
                            label="Barcode"
                            value={barcode}
                            onChange={(event) => {
                                setBarcode(event.target.value);
                                setImage(null);
                            }}
                            inputMode="numeric"
                            placeholder="0123456789012"
                        />
                        <Button
                            type="submit"
                            variant="primary"
                            className="w-full"
                            disabled={busy || barcode.trim() === ''}
                        >
                            {busy ? 'Scanning…' : 'Analyze'}
                        </Button>
                    </form>
                ) : null}
            </section>

            {busy ? <p className="font-body text-sm text-body">Scanning…</p> : null}

            {error ? <p className="font-body text-sm text-status-error">{error}</p> : null}

            {result && verdict ? (
                <section className="rounded-card border border-border-light bg-white p-ds-md sm:p-ds-lg">
                    <div
                        className={`inline-flex rounded-full px-ds-md py-ds-sm font-montserrat text-sm font-bold uppercase tracking-wider text-white ${verdict.className}`}
                    >
                        {verdict.label}
                    </div>
                    <h2 className="mt-ds-sm font-montserrat text-2xl font-semibold text-heading">{result.product_name}</h2>
                    <p className="mt-ds-sm font-body text-sm text-body">{result.extracted_text}</p>

                    {Array.isArray(result.flags) && result.flags.length > 0 ? (
                        <ul className="mt-ds-md flex flex-col gap-ds-sm">
                            {result.flags.map((flag) => (
                                <li key={flag.canonical_name} className="rounded-card bg-status-error/5 p-ds-sm">
                                    <p className="font-montserrat text-sm font-semibold text-status-error">
                                        {flag.canonical_name}
                                        {flagCode(flag) ? (
                                            <span className="ml-ds-sm font-body text-xs font-semibold uppercase tracking-wider">
                                                {' '}
                                                {flagCode(flag)}
                                            </span>
                                        ) : null}
                                    </p>
                                    <p className="mt-ds-sm font-body text-sm text-body">{flag.reason}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-ds-md font-body text-sm text-brand-primary">
                            No Meal Craft banned ingredients or materials were found.
                        </p>
                    )}

                    {Array.isArray(result.swaps) && result.swaps.length > 0 ? (
                        <div className="mt-ds-lg">
                            <h3 className="font-montserrat text-lg font-semibold text-heading">Clean swaps</h3>
                            <div className="mt-ds-sm grid grid-cols-1 gap-ds-sm sm:grid-cols-3">
                                {result.swaps.map((product) => (
                                    <button
                                        key={product.id}
                                        type="button"
                                        onClick={() => setActiveProduct(product)}
                                        className="rounded-card border border-border-light p-ds-md text-left"
                                    >
                                        <p className="font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-brand-accent">
                                            {product.brand_name}
                                        </p>
                                        <p className="mt-ds-sm font-montserrat text-base font-semibold text-heading">
                                            {product.name}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </section>
            ) : null}

            <p className="pb-ds-sm text-center font-body text-xs text-body md:hidden">
                Live camera stays off until you tap start.
            </p>

            <ProductDetailDrawer
                product={activeProduct}
                region={region}
                onClose={() => setActiveProduct(null)}
            />
        </div>
        </CustomerInertiaShell>
    );
}

ShopScanner.layout = (pageOrProps) => resolveInertiaLayoutChild(pageOrProps);
