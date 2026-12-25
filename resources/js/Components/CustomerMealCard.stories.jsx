import CustomerMealCard from './CustomerMealCard.jsx';

const MEAL = {
    title: 'Herb chicken quinoa plate',
    imageUrl: 'https://images.unsplash.com/photo-1604908177225-6b9dd98ec605?auto=format&fit=crop&w=1400&q=80',
    macros: { calories: 610, protein: '48g', carbs: '58g', fat: '19g' },
};

function MealCardStoryCanvas({ children }) {
    return (
        <div className="min-h-[80vh] w-full bg-surface-soft px-4 py-8 md:px-8">
            <div className="mx-auto flex max-w-5xl justify-center rounded-[12px] border border-gray-200 bg-white p-5 shadow-sm">
                {children}
            </div>
        </div>
    );
}

export default {
    title: 'Design System/04. Organisms/DataCard/CustomerMealCard',
    component: CustomerMealCard,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component: 'Consultation / customer meal card on the shared 336px deck shell.',
            },
        },
    },
    args: {
        deck: true,
        title: MEAL.title,
        imageUrl: MEAL.imageUrl,
        imageAlt: MEAL.title,
        macros: MEAL.macros,
        selected: false,
        onViewDetails: () => {},
        onToggleSelected: () => {},
    },
};

export const Default = {
    name: 'Deck (336px)',
    render: (args) => (
        <MealCardStoryCanvas>
            <CustomerMealCard {...args} />
        </MealCardStoryCanvas>
    ),
};

export const Selected = {
    args: {
        selected: true,
    },
    render: (args) => (
        <MealCardStoryCanvas>
            <CustomerMealCard {...args} />
        </MealCardStoryCanvas>
    ),
};

export const Favourited = {
    args: {
        favourited: true,
        likesCount: 12,
        onToggleFavourite: () => {},
    },
    render: (args) => (
        <MealCardStoryCanvas>
            <CustomerMealCard {...args} />
        </MealCardStoryCanvas>
    ),
};
