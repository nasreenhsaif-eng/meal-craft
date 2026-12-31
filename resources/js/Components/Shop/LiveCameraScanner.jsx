import { useCallback, useEffect, useRef, useState } from 'react';
import Button from '../Atoms/Button/Button.jsx';
import { IconCamera } from '../Atoms/SvgIcons.jsx';
import {
    shouldAutoStartCameraOnMount,
    shouldStopCamera,
    stopMediaStream,
    subscribeDesktopScannerViewport,
} from './scannerCamera.js';

const BARCODE_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code'];

function ViewfinderGuides() {
    const corner = 'pointer-events-none absolute h-8 w-8 border-brand-primary';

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
        <div className="flex flex-col gap-ds-sm">
            <div
                className={[
                    'relative aspect-[4/3] w-full overflow-hidden rounded-3xl',
                    streaming ? 'bg-heading' : 'bg-brand-primary/10',
                ].join(' ')}
            >
                <video
                    ref={videoRef}
                    className={['h-full w-full object-cover', streaming ? '' : 'hidden'].join(' ')}
                    playsInline
                    muted
                />
                {showIdleChrome ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-ds-sm px-ds-lg text-center">
                        <ViewfinderGuides />
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-primary shadow-sm">
                            <IconCamera className="h-7 w-7" />
                        </span>
                        <p className="font-body text-sm text-body">Camera is off</p>
                    </div>
                ) : (
                    <ViewfinderGuides />
                )}
            </div>
            {status && status !== 'Camera is off' ? <p className="font-body text-sm text-body">{status}</p> : null}
            {error ? <p className="font-body text-sm text-status-error">{error}</p> : null}
            {streaming ? (
                <Button
                    variant="reversed"
                    className="w-full"
                    onClick={() => stopCamera('modeSwitchedOff')}
                    disabled={disabled}
                >
                    Stop camera
                </Button>
            ) : (
                <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => void startCamera()}
                    disabled={disabled}
                >
                    Start rear camera
                </Button>
            )}
            {streaming ? (
                <Button
                    variant="reversed"
                    className="w-full"
                    onClick={captureFrame}
                    disabled={!ready || !streaming || disabled}
                >
                    Capture label photo
                </Button>
            ) : null}
        </div>
    );
}
