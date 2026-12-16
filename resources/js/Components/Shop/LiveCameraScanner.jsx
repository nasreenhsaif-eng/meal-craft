import { useCallback, useEffect, useRef, useState } from 'react';
import {
    shouldAutoStartCameraOnMount,
    shouldStopCamera,
    stopMediaStream,
    subscribeDesktopScannerViewport,
} from './scannerCamera.js';

const BARCODE_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code'];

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
    const [status, setStatus] = useState('Camera is off. Tap start to use the rear camera.');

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
                    : 'Camera is off. Tap start to use the rear camera.',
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
                    ? 'Camera is off. Tap start to use the rear camera.'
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

    return (
        <div className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-[16px] bg-[#262A22]">
                <video
                    ref={videoRef}
                    className={['aspect-[4/3] w-full object-cover', streaming ? '' : 'hidden'].join(' ')}
                    playsInline
                    muted
                />
                {streaming ? null : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center px-6 text-center">
                        <p className="font-body text-sm text-white/80">
                            Rear camera is off until you start it.
                        </p>
                    </div>
                )}
            </div>
            {status ? <p className="font-body text-sm text-body">{status}</p> : null}
            {error ? <p className="font-body text-sm text-[#C44F5D]">{error}</p> : null}
            <div className="flex flex-col gap-2 sm:flex-row">
                {streaming ? (
                    <button
                        type="button"
                        onClick={() => stopCamera('modeSwitchedOff')}
                        disabled={disabled}
                        className="inline-flex min-h-11 items-center justify-center rounded-[12px] bg-white px-4 font-montserrat text-sm font-bold uppercase tracking-wider text-heading ring-1 ring-gray-200 disabled:opacity-50"
                    >
                        Stop camera
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={() => void startCamera()}
                        disabled={disabled}
                        className="inline-flex min-h-11 items-center justify-center rounded-[12px] bg-[#6E8C47] px-4 font-montserrat text-sm font-bold uppercase tracking-wider text-white disabled:opacity-50"
                    >
                        Start rear camera
                    </button>
                )}
                <button
                    type="button"
                    onClick={captureFrame}
                    disabled={!ready || !streaming || disabled}
                    className="inline-flex min-h-11 items-center justify-center rounded-[12px] bg-[#2F4C9B] px-4 font-montserrat text-sm font-bold uppercase tracking-wider text-white disabled:opacity-50"
                >
                    Capture label photo
                </button>
            </div>
        </div>
    );
}
