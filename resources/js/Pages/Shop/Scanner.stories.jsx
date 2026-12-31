import ShopScanner from './Scanner.jsx';
import { withOnboardingMobileFrame } from '../Onboarding/onboardingStoryDecorators.jsx';

const REGIONS = [
    { code: 'GLOBAL', label: 'Global' },
    { code: 'US', label: 'United States' },
    { code: 'UK', label: 'United Kingdom' },
    { code: 'EU', label: 'Europe' },
];

export default {
    title: 'Design System/06. Pages/App/Scanner',
    component: ShopScanner,
    parameters: {
        layout: 'fullscreen',
        a11y: {
            test: 'error',
        },
        docs: {
            description: {
                component:
                    'In-app toxicity scanner at `/shop/scanner` — consultation shell, Back button, region pill, and camera/upload actions.',
            },
        },
    },
    decorators: withOnboardingMobileFrame,
};

export const AuthenticatedApp = {
    name: 'App layout — Back to home',
    render: () => (
        <ShopScanner
            preview
            authenticated
            customerName="Diy Tester"
            regions={REGIONS}
            selectedRegion="GLOBAL"
            homeUrl="/app"
            cartUrl="/app/cart"
            profileUrl="/app/profile"
            appShopUrl="/app/shop"
            favouritesUrl="/app/favourites"
            toolsUrl="/app/tools"
            analyzeUrl="/api/scanner/analyze"
        />
    ),
};

export const GuestFallback = {
    name: 'Guest — app shell without tabs',
    render: () => (
        <ShopScanner
            preview
            authenticated={false}
            regions={REGIONS}
            selectedRegion="GLOBAL"
            homeUrl="/"
            cartUrl="/login"
            analyzeUrl="/api/scanner/analyze"
        />
    ),
};
