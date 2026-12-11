import { useEffect, useState } from 'react';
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
 * Full-bleed intro: video (or poster fallback) → Meal Craft animated splash → unmount.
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
            <div
                data-landing-intro="logo"
                className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-x-clip bg-[#1C2416] px-4"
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
                <MealCraftLogo
                    variant="marketing-animated"
                    width={260}
                    className="max-w-full"
                    alt="Meal Craft"
                    onAnimationComplete={() => setStage('hero')}
                />
            </div>
        );
    }

    return (
        <div
            data-landing-intro="video"
            className="fixed inset-0 z-50 overflow-x-clip bg-[#1C2416]"
            role="dialog"
            aria-label="Meal Craft introduction"
        >
            <video
                className="h-full w-full object-cover"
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
            <button
                type="button"
                className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 font-montserrat text-sm font-semibold uppercase tracking-[0.2em] text-white/80 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C2416]"
                onClick={() => setStage('logo')}
            >
                Skip
            </button>
        </div>
    );
}
