import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
    DESKTOP_UPLOAD_VISIBILITY_CLASS,
    LIVE_CAMERA_VISIBILITY_CLASS,
    MOBILE_UPLOAD_VISIBILITY_CLASS,
    SCANNER_DESKTOP_MEDIA_QUERY,
    SCANNER_DESKTOP_MIN_WIDTH_PX,
    isDesktopScannerViewport,
    shouldAutoStartCameraOnMount,
    shouldShowLiveCamera,
    shouldStopCamera,
    stopMediaStream,
    subscribeDesktopScannerViewport,
} from './scannerCamera.js';

describe('scanner viewport', () => {
    it('hides live camera at the Tailwind md / 768px desktop breakpoint', () => {
        expect(SCANNER_DESKTOP_MIN_WIDTH_PX).toBe(768);
        expect(SCANNER_DESKTOP_MEDIA_QUERY).toBe('(min-width: 48rem)');
        expect(LIVE_CAMERA_VISIBILITY_CLASS).toBe('md:hidden');
        expect(MOBILE_UPLOAD_VISIBILITY_CLASS).toBe('md:hidden');
        expect(DESKTOP_UPLOAD_VISIBILITY_CLASS).toBe('hidden md:block');

        expect(shouldShowLiveCamera(767)).toBe(true);
        expect(isDesktopScannerViewport(767)).toBe(false);

        expect(shouldShowLiveCamera(768)).toBe(false);
        expect(isDesktopScannerViewport(768)).toBe(true);
        expect(shouldShowLiveCamera(1280)).toBe(false);
    });
});

describe('camera lifecycle', () => {
    it('does not auto-start the camera on mount', () => {
        expect(shouldAutoStartCameraOnMount()).toBe(false);
    });

    it('stops the stream on unmount, desktop resize, or mode switch', () => {
        expect(shouldStopCamera({})).toBe(false);
        expect(shouldStopCamera({ unmounted: true })).toBe(true);
        expect(shouldStopCamera({ isDesktop: true })).toBe(true);
        expect(shouldStopCamera({ modeSwitchedOff: true })).toBe(true);
    });

    it('stops every media track on the active stream', () => {
        const stop = vi.fn();
        const stream = {
            getTracks: () => [{ stop }, { stop }],
        };

        stopMediaStream(stream);
        stopMediaStream(null);
        stopMediaStream(undefined);

        expect(stop).toHaveBeenCalledTimes(2);
    });
});

describe('subscribeDesktopScannerViewport', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('emits desktop immediately and stops listening on unsubscribe', () => {
        const listeners = new Set();
        const mediaQueryList = {
            matches: true,
            addEventListener: (_event, listener) => listeners.add(listener),
            removeEventListener: (_event, listener) => listeners.delete(listener),
        };

        vi.stubGlobal('window', {
            matchMedia: () => mediaQueryList,
        });

        const onChange = vi.fn();
        const unsubscribe = subscribeDesktopScannerViewport(onChange);

        expect(onChange).toHaveBeenCalledWith(true);

        mediaQueryList.matches = false;
        listeners.forEach((listener) => listener());
        expect(onChange).toHaveBeenLastCalledWith(false);

        unsubscribe();
        expect(listeners.size).toBe(0);
    });
});

describe('scanner page wiring', () => {
    const dir = dirname(fileURLToPath(import.meta.url));

    it('shows live camera only below md and upload-only on desktop', () => {
        const source = readFileSync(join(dir, '../../Pages/Shop/Scanner.jsx'), 'utf8');

        expect(source).toContain('LIVE_CAMERA_VISIBILITY_CLASS');
        expect(source).toContain('data-scanner-section="live-camera"');
        expect(source).toContain('data-scanner-section="upload"');
        expect(source).toContain('Scan a label or barcode');
        expect(source).toContain('Point at a label or barcode, upload a photo, or type a code.');
        expect(source).toContain('Upload photo');
        expect(source).toContain('Enter barcode');
        expect(source).toContain('Live camera stays off until you tap start.');
        expect(source).toContain('CustomerInertiaShell');
        expect(source).toContain('← Back');
        expect(source).toContain('window.history.back()');
        expect(source).toContain('window.history.length');
        expect(source).toContain('px-ds-md');
        expect(source).toContain('font-serif');
        expect(source).toContain('text-brand-accent');
        expect(source).toContain('Button');
        expect(source).not.toContain('PLAYFAIR');
        expect(source).not.toContain('#556C37');
        expect(source).not.toContain('#F1F4EC');
        expect(source).not.toContain('PublicSiteLayout');
    });

    it('does not call getUserMedia unless the start-on-mount gate is true', () => {
        const source = readFileSync(join(dir, './LiveCameraScanner.jsx'), 'utf8');

        expect(source).toContain('shouldAutoStartCameraOnMount');
        expect(source).toContain('Start rear camera');
        expect(source).toContain('Stop camera');
        expect(source).toContain('bg-brand-primary/10');
        expect(source).toContain('border-brand-primary');
        expect(source).not.toContain('#556C37');
        expect(source).not.toContain('#F1F4EC');
        expect(source).toMatch(/if \(shouldAutoStartCameraOnMount\(\)\) \{\s*void startCameraRef\.current\(\);/);
        expect(source).toContain('subscribeDesktopScannerViewport');
        expect(source).toContain('stopMediaStream');
    });
});
