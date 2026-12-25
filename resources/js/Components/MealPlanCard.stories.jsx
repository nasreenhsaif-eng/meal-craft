import MealPlanCard from './MealPlanCard.jsx';

function MealPlanCardStoryCanvas({ children }) {
    return (
        <div className="min-h-[80vh] w-full bg-surface-soft px-4 py-8 md:px-8">
            <div className="mx-auto flex max-w-5xl justify-center rounded-[12px] border border-gray-200 bg-white p-5 shadow-sm">
                {children}
            </div>
        </div>
    );
}

export default {
    title: 'Design System/04. Organisms/DataCard/MealPlanCard',
    component: MealPlanCard,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component: 'Admin meal-plan library card on the shared 336px shell.',
            },
        },
    },
    args: {
        title: 'Balanced anti-inflammatory week',
        dateRangeLabel: '12–18 Jan',
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1400&q=80',
        imageAlt: 'Balanced anti-inflammatory week',
        primaryActionLabel: 'View details',
        onPrimaryAction: () => {},
    },
};

export const Default = {
    render: (args) => (
        <MealPlanCardStoryCanvas>
            <MealPlanCard {...args} />
        </MealPlanCardStoryCanvas>
    ),
};

export const ImageFallback = {
    name: 'Image fallback',
    args: {
        imageUrl: 'https://example.invalid/does-not-exist.jpg',
    },
    render: (args) => (
        <MealPlanCardStoryCanvas>
            <MealPlanCard {...args} />
        </MealPlanCardStoryCanvas>
    ),
};
