/** Tailwind `md` — 48rem / 768px at a 16px root. Live camera is mobile-only below this. */
export const SCANNER_DESKTOP_MIN_WIDTH_PX = 768;

/** Matches Tailwind v4 `md:` (`@media (width >= 48rem)`). */
export const SCANNER_DESKTOP_MEDIA_QUERY = '(min-width: 48rem)';

/** Mobile-only live camera wrapper (`< 768px`). */
export const LIVE_CAMERA_VISIBILITY_CLASS = 'md:hidden';

/** Mobile upload/barcode block, shown alongside the camera. */
export const MOBILE_UPLOAD_VISIBILITY_CLASS = 'md:hidden';

/** Desktop upload/barcode block (`>= 768px`). */
export const DESKTOP_UPLOAD_VISIBILITY_CLASS = 'hidden md:block';

/**
 * @param {number} width
 * @returns {boolean}
 */
export function isDesktopScannerViewport(width) {
    return Number(width) >= SCANNER_DESKTOP_MIN_WIDTH_PX;
}

/**
 * @param {number} width
 * @returns {boolean}
 */
export function shouldShowLiveCamera(width) {
    return !isDesktopScannerViewport(width);
}

/**
 * Live camera must never request media on mount. Start only after an explicit tap.
 *
 * @returns {false}
 */
export function shouldAutoStartCameraOnMount() {
    return false;
}

/**
 * @param {{ unmounted?: boolean, isDesktop?: boolean, modeSwitchedOff?: boolean }} [flags]
 * @returns {boolean}
 */
export function shouldStopCamera({ unmounted = false, isDesktop = false, modeSwitchedOff = false } = {}) {
    return Boolean(unmounted || isDesktop || modeSwitchedOff);
}

/**
 * Stop every track on a MediaStream. Safe to call with a missing stream.
 *
 * @param {MediaStream | null | undefined} stream
 */
export function stopMediaStream(stream) {
    if (stream == null || typeof stream.getTracks !== 'function') {
        return;
    }

    stream.getTracks().forEach((track) => {
        if (typeof track.stop === 'function') {
            track.stop();
        }
    });
}

/**
 * Subscribe to the Tailwind `md` breakpoint. Calls `onChange(isDesktop)` immediately
 * and whenever the viewport crosses 48rem / 768px.
 *
 * @param {(isDesktop: boolean) => void} onChange
 * @returns {() => void} unsubscribe
 */
export function subscribeDesktopScannerViewport(onChange) {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        onChange(false);

        return () => {};
    }

    const mediaQueryList = window.matchMedia(SCANNER_DESKTOP_MEDIA_QUERY);
    const emit = () => onChange(Boolean(mediaQueryList.matches));

    emit();

    if (typeof mediaQueryList.addEventListener === 'function') {
        mediaQueryList.addEventListener('change', emit);

        return () => mediaQueryList.removeEventListener('change', emit);
    }

    mediaQueryList.addListener(emit);

    return () => mediaQueryList.removeListener(emit);
}
