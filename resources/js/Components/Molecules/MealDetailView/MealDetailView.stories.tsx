import MealDetailView from './MealDetailView';
import { mealDetailViewFixture, salmonCashewCreamMealDetailFixture } from './mealDetailViewFixture';
import { withOnboardingMobileFrame } from '../../../Pages/Onboarding/onboardingStoryDecorators.jsx';

export default {
    title: 'Design System/04. Organisms/DataCard/MealDetailView',
    component: MealDetailView,
    parameters: {
        layout: 'fullscreen',
    },
};

export const ExpandedOvulatoryPhase = {
    name: 'Expanded view (ovulatory phase)',
    render: () => (
        <div className="min-h-screen bg-[#F8F9F6] px-4 py-10 md:px-8">
            <MealDetailView meal={mealDetailViewFixture} />
        </div>
    ),
};

export const SalmonCashewCreamRoastedVegetables = {
    name: 'Salmon Cashew Cream & Roasted Mixed Vegetables',
    decorators: withOnboardingMobileFrame,
    render: () => (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-white">
            <div className="shrink-0 border-b border-gray-200 px-4 py-3">
                <h2 className="font-montserrat text-lg font-bold text-heading">
                    Salmon Cashew Cream &amp; Roasted Mixed Vegetables
                </h2>
            </div>
            <MealDetailView meal={salmonCashewCreamMealDetailFixture} embedded />
        </div>
    ),
};
