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
                    'Public marketing landing with no intro overlay: split hero (copy left, `vertical-marketing` logo right), then four meal plans, journey, heritage foods, zero-tolerance standard, and footer. Get Started opens join. The person icon at the top right opens login.',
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
        shopHref: useHerd ? 'https://meal-craft.test/shop' : '/shop',
        scannerHref: useHerd ? 'https://meal-craft.test/shop/scanner' : '/shop/scanner',
    };
}

/** Split hero — copy on the left, Meal Craft lockup on the right. No intro video or seal overlay. */
export const Default = {
    name: 'Default',
    render: () => <LandingPage {...herdHrefs()} />,
};
