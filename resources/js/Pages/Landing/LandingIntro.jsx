import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import MealCraftLogo from '../../Components/Atoms/Logo/MealCraftLogo.jsx';

/**
 * Opening clip at `public/videos/landing/intro.mp4`.
 * Plays the full file (native `ended`) at 1×, then the `marketing-animated` splash, then the hero.
 * Skip still jumps to the logo. Query string busts a cached previous intro at the same path.
 */
export const LANDING_INTRO_VIDEO_SRC = '/videos/landing/intro.mp4?v=dc8f0648';
export const LANDING_INTRO_POSTER_SRC = '/images/landing/kitchen-hero.jpg';
export const LANDING_INTRO_PLAYBACK_RATE = 1;

const VIDEO_ERROR_FALLBACK_MS = 2800;

/**
 * Viewport-locked overlay. Avoid `inset-0` — ancestors with `overflow-x-clip` become
 * containing blocks, stretching the intro to the full landing column.
 */
const INTRO_OVERLAY =
    'fixed top-0 left-0 z-50 flex h-dvh w-full max-w-full items-center justify-center overflow-hidden bg-[#1C2416]';

/**
 * HTML video ignores a `playbackRate` JSX attribute; set the DOM property.
 *
 * @param {EventTarget | null} video
 */
function applyIntroPlaybackRate(video) {
    if (!(video instanceof HTMLVideoElement)) {
        return;
    }

    video.defaultPlaybackRate = LANDING_INTRO_PLAYBACK_RATE;
    video.playbackRate = LANDING_INTRO_PLAYBACK_RATE;
}

/**
 * @param {unknown} stage
 * @returns {'video' | 'logo' | 'hero'}
 */
export function resolveLandingIntroStage(stage) {
    if (stage === 'logo' || stage === 'hero' || stage === 'video') {
        return stage;
    }

    return 'video';
}

/**
 * @returns {boolean}
 */
function prefersReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * @param {{ children: import('react').ReactNode }} props
 */
function IntroPortal({ children }) {
    if (typeof document === 'undefined') {
        return children;
    }

    return createPortal(children, document.body);
}

/**
 * Full-bleed intro: video (or poster fallback) → Meal Craft animated splash → unmount.
 * Portaled to `document.body` and sized with `h-dvh` so 360–440px phones center the clip.
 * No phone-frame chrome.
 *
 * @param {{
 *   onComplete?: () => void;
 *   initialStage?: 'video' | 'logo' | 'hero';
 * }} props
 */
export default function LandingIntro({ onComplete, initialStage = 'video' }) {
    const [stage, setStage] = useState(() => {
        if (prefersReducedMotion()) {
            return 'hero';
        }

        return resolveLandingIntroStage(initialStage);
    });

    useEffect(() => {
        if (stage !== 'hero') {
            return undefined;
        }

        onComplete?.();

        return undefined;
    }, [stage, onComplete]);

    useEffect(() => {
        if (stage === 'hero') {
            return undefined;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [stage]);

    if (stage === 'hero') {
        return null;
    }

    if (stage === 'logo') {
        return (
            <IntroPortal>
                <div
                    data-landing-intro="logo"
                    className={`${INTRO_OVERLAY} cursor-pointer px-4`}
                    role="dialog"
                    aria-label="Meal Craft"
                    onClick={() => setStage('hero')}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === 'Escape' || event.key === ' ') {
                            event.preventDefault();
                            setStage('hero');
                        }
                    }}
                    tabIndex={0}
                >
                    <div className="mx-auto flex w-full min-w-0 max-w-[min(16.25rem,100%)] flex-col items-center justify-center">
                        <MealCraftLogo
                            variant="marketing-animated"
                            width={260}
                            className="w-full min-w-0 max-w-full"
                            alt="Meal Craft"
                            onAnimationComplete={() => setStage('hero')}
                        />
                    </div>
                </div>
            </IntroPortal>
        );
    }

    return (
        <IntroPortal>
            <div
                data-landing-intro="video"
                className={INTRO_OVERLAY}
                role="dialog"
                aria-label="Meal Craft introduction"
            >
                <video
                    className="absolute top-0 left-0 h-full w-full object-cover object-center"
                    src={LANDING_INTRO_VIDEO_SRC}
                    poster={LANDING_INTRO_POSTER_SRC}
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    data-playback-rate={LANDING_INTRO_PLAYBACK_RATE}
                    ref={applyIntroPlaybackRate}
                    onLoadedMetadata={(event) => applyIntroPlaybackRate(event.currentTarget)}
                    onPlay={(event) => applyIntroPlaybackRate(event.currentTarget)}
                    onEnded={() => setStage('logo')}
                    onError={() => {
                        window.setTimeout(() => {
                            setStage((current) => (current === 'video' ? 'logo' : current));
                        }, VIDEO_ERROR_FALLBACK_MS);
                    }}
                />
                <div className="absolute inset-x-0 bottom-8 z-10 flex justify-center">
                    <button
                        type="button"
                        className="font-montserrat text-sm font-semibold uppercase tracking-[0.2em] text-white/80 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C2416]"
                        onClick={() => setStage('logo')}
                    >
                        Skip
                    </button>
                </div>
            </div>
        </IntroPortal>
    );
}
