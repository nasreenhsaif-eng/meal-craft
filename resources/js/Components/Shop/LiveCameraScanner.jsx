import { useCallback, useEffect, useRef, useState } from 'react';
import {
    shouldAutoStartCameraOnMount,
    shouldStopCamera,
    stopMediaStream,
    subscribeDesktopScannerViewport,
} from './scannerCamera.js';

const BARCODE_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code'];

function CameraGlyph({ className }) {
    return (
        <svg className={className} width={28} height={28} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M4.5 8.5h2.2l1.1-1.8A1.5 1.5 0 0 1 9.1 6h5.8a1.5 1.5 0 0 1 1.3.7l1.1 1.8h2.2A1.5 1.5 0 0 1 21 10v7.5A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5V10a1.5 1.5 0 0 1 1.5-1.5Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
            />
            <circle cx="12" cy="13.2" r="3.1" stroke="currentColor" strokeWidth="1.7" />
        </svg>
    );
}

function ViewfinderGuides() {
    const corner = 'pointer-events-none absolute h-8 w-8 border-[#556C37]';

    return (
        <>
            <span className={`${corner} left-4 top-4 rounded-tl-lg border-l-2 border-t-2`} />
            <span className={`${corner} right-4 top-4 rounded-tr-lg border-r-2 border-t-2`} />
            <span className={`${corner} bottom-4 left-4 rounded-bl-lg border-b-2 border-l-2`} />
            <span className={`${corner} bottom-4 right-4 rounded-br-lg border-b-2 border-r-2`} />
        </>
    );
}

/**
 * @param {object} props
 * @param {boolean} [props.disabled]
 * @param {(barcode: string) => void} props.onBarcode
 * @param {(file: File) => void} props.onCapture
 */
export default function LiveCameraScanner({ disabled = false, onBarcode, onCapture }) {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const detectorRef = useRef(null);
    const scanTimerRef = useRef(0);
    const handledBarcodeRef = useRef('');
    const startGenerationRef = useRef(0);
    const startCameraRef = useRef(() => Promise.resolve());
    const stopCameraRef = useRef(() => {});
    const isDesktopRef = useRef(false);
    const [streaming, setStreaming] = useState(false);
    const [ready, setReady] = useState(false);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('Camera is off');

    const haltStream = useCallback(() => {
        window.clearTimeout(scanTimerRef.current);
        stopMediaStream(streamRef.current);
        streamRef.current = null;
        detectorRef.current = null;

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        setReady(false);
        setStreaming(false);
    }, []);

    const stopCamera = useCallback(
        (reason = 'modeSwitchedOff') => {
            startGenerationRef.current += 1;
            haltStream();
            setStatus(
                reason === 'desktop'
                    ? 'Live camera is unavailable on desktop. Upload a photo or type a barcode.'
                    : 'Camera is off',
            );
        },
        [haltStream],
    );

    const startCamera = useCallback(async () => {
        if (disabled || isDesktopRef.current) {
            if (isDesktopRef.current) {
                setStatus('Live camera is unavailable on desktop. Upload a photo or type a barcode.');
            }

            return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            setError('This browser cannot open the camera. Use photo upload or a typed barcode instead.');
            setStatus('');
            return;
        }

        const generation = startGenerationRef.current + 1;
        startGenerationRef.current = generation;
        setError('');
        setStatus('Starting camera…');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: {
                    facingMode: { ideal: 'environment' },
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                },
            });

            if (generation !== startGenerationRef.current) {
                stopMediaStream(stream);
                return;
            }

            streamRef.current = stream;
            setStreaming(true);

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }

            if (generation !== startGenerationRef.current) {
                haltStream();
                return;
            }

            if (typeof window.BarcodeDetector === 'function') {
                try {
                    detectorRef.current = new window.BarcodeDetector({ formats: BARCODE_FORMATS });
                    setStatus('Point the camera at a barcode, or capture a label photo.');
                } catch {
                    detectorRef.current = null;
                    setStatus('Live barcode detection is unavailable. Capture a photo of the barcode or label.');
                }
            } else {
                detectorRef.current = null;
                setStatus('Live barcode detection is unavailable. Capture a photo of the barcode or label.');
            }

            setReady(true);
        } catch {
            if (generation !== startGenerationRef.current) {
                return;
            }

            haltStream();
            setError('Camera access was blocked. Allow the camera, or use photo upload / a typed barcode.');
            setStatus('');
        }
    }, [disabled, haltStream]);

    startCameraRef.current = startCamera;
    stopCameraRef.current = stopCamera;

    useEffect(() => {
        if (shouldAutoStartCameraOnMount()) {
            void startCameraRef.current();
        }

        const unsubscribe = subscribeDesktopScannerViewport((isDesktop) => {
            isDesktopRef.current = isDesktop;

            if (shouldStopCamera({ isDesktop })) {
                stopCameraRef.current('desktop');
                return;
            }

            setStatus((current) => (
                current.startsWith('Live camera is unavailable on desktop')
                    ? 'Camera is off'
                    : current
            ));
        });

        return () => {
            unsubscribe();

            if (shouldStopCamera({ unmounted: true })) {
                startGenerationRef.current += 1;
                haltStream();
            }
        };
    }, [haltStream]);

    useEffect(() => {
        if (!ready || !streaming || disabled || detectorRef.current == null) {
            return undefined;
        }

        let active = true;

        const scan = async () => {
            const video = videoRef.current;
            const detector = detectorRef.current;

            if (!active || !video || detector == null || video.readyState < 2) {
                scanTimerRef.current = window.setTimeout(scan, 350);
                return;
            }

            try {
                const codes = await detector.detect(video);
                const value = String(codes[0]?.rawValue ?? '').replace(/\D+/g, '');

                if (value !== '' && value !== handledBarcodeRef.current) {
                    handledBarcodeRef.current = value;
                    onBarcode(value);
                    return;
                }
            } catch {
                // Keep scanning; a single failed frame should not stop the camera.
            }

            scanTimerRef.current = window.setTimeout(scan, 350);
        };

        scan();

        return () => {
            active = false;
            window.clearTimeout(scanTimerRef.current);
        };
    }, [disabled, onBarcode, ready, streaming]);

    const captureFrame = () => {
        const video = videoRef.current;

        if (!video || video.videoWidth === 0 || disabled || !streaming) {
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');

        if (!context) {
            return;
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    return;
                }

                onCapture(new File([blob], 'label-capture.jpg', { type: 'image/jpeg' }));
            },
            'image/jpeg',
            0.92,
        );
    };

    const showIdleChrome = !streaming;

    return (
        <div className="flex flex-col gap-3">
            <div
                className={[
                    'relative aspect-[4/3] w-full overflow-hidden rounded-3xl',
                    streaming ? 'bg-[#262A22]' : 'bg-[#F1F4EC]',
                ].join(' ')}
            >
                <video
                    ref={videoRef}
                    className={['h-full w-full object-cover', streaming ? '' : 'hidden'].join(' ')}
                    playsInline
                    muted
                />
                {showIdleChrome ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
                        <ViewfinderGuides />
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#556C37] shadow-sm">
                            <CameraGlyph className="h-7 w-7" />
                        </span>
                        <p className="font-body text-sm text-body">Camera is off</p>
                    </div>
                ) : (
                    <ViewfinderGuides />
                )}
            </div>
            {status && status !== 'Camera is off' ? <p className="font-body text-sm text-body">{status}</p> : null}
            {error ? <p className="font-body text-sm text-[#C44F5D]">{error}</p> : null}
            {streaming ? (
                <button
                    type="button"
                    onClick={() => stopCamera('modeSwitchedOff')}
                    disabled={disabled}
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-[12px] border border-[#556C37]/20 bg-white px-4 font-montserrat text-sm font-semibold text-[#556C37] disabled:opacity-50"
                >
                    Stop camera
                </button>
            ) : (
                <button
                    type="button"
                    onClick={() => void startCamera()}
                    disabled={disabled}
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-[12px] bg-[#556C37] px-4 font-montserrat text-sm font-semibold text-white disabled:opacity-50"
                >
                    Start rear camera
                </button>
            )}
            {streaming ? (
                <button
                    type="button"
                    onClick={captureFrame}
                    disabled={!ready || !streaming || disabled}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-[12px] border border-gray-200 bg-white px-4 font-montserrat text-sm font-semibold text-heading disabled:opacity-50"
                >
                    Capture label photo
                </button>
            ) : null}
        </div>
    );
}
