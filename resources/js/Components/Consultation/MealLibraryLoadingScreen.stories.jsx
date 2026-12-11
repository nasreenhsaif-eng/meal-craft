import MealLibraryLoadingScreen from './MealLibraryLoadingScreen.jsx';
import { withConsultationMobileFrame } from '../../Pages/Consultation/consultationStoryDecorators.jsx';

export default {
    title: 'Design System/04. Organisms/Consultation/MealLibraryLoadingScreen',
    component: MealLibraryLoadingScreen,
    decorators: withConsultationMobileFrame,
    parameters: {
        layout: 'fullscreen',
        canvasBackground: 'white',
        a11y: { config: { rules: [{ id: 'color-contrast', enabled: true }] } },
        docs: {
            description: {
                component:
                    'Full-screen meal-library wait: looping `minimal-animated` seal and adapted-portions copy. Meals are not shown until this screen completes.',
            },
        },
    },
};

export const Default = {
    name: 'Full screen — 390',
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
    },
    render: () => <MealLibraryLoadingScreen onBack={() => {}} />,
};

export const CompactPhone = {
    name: 'Full screen — 360',
    parameters: {
        viewport: {
            defaultViewport: 'mobile2',
        },
    },
    render: () => <MealLibraryLoadingScreen onBack={() => {}} />,
};
