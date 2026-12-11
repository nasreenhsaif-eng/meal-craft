import LandingPage from './LandingPage';

export default {
    title: 'Design System/06. Pages/Landing/LandingPage',
    component: LandingPage,
    parameters: {
        layout: 'fullscreen',
        canvasBackground: 'white',
        docs: {
            description: {
                component:
                    'Public marketing landing: full intro clip (`/videos/landing/intro.mp4`) then the `marketing-animated` splash, then a centered-CTA hero. Four meal plans, journey, heritage foods, zero-tolerance standard, and footer. Get Started opens join. The person icon at the top right opens login.',
            },
        },
    },
};

function herdHrefs() {
    const useHerd =
        window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';

    return {
        loginHref: useHerd ? 'https://meal-craft.test/login' : '/login',
        joinHref: useHerd ? 'https://meal-craft.test/join' : '/join',
    };
}

/** Full sequence: entire intro clip (or poster fallback) → animated splash → hero. */
export const Default = {
    name: 'Default',
    render: () => <LandingPage {...herdHrefs()} />,
};

/** Hero only — centered Get Started, no intro overlay. */
export const Hero = {
    name: 'Hero',
    render: () => <LandingPage {...herdHrefs()} introStage="hero" />,
};

/** Starts on the marketing-animated splash. */
export const AnimatedLogo = {
    name: 'Animated logo',
    render: () => <LandingPage {...herdHrefs()} introStage="logo" />,
};
