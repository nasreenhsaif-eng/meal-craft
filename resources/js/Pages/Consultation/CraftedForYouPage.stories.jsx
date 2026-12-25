import { useState } from 'react';
import CraftedForYouPage from './CraftedForYouPage.jsx';
import { withConsultationMobileFrame } from './consultationStoryDecorators.jsx';
import { consultationMeals } from '../../consultation/consultationMockMeals.js';
import { consultationDeckOptionsForSlotKey } from '../../Components/Consultation/ChooseYourMeals.jsx';
import StackedDeckCarousel from '../../Components/MealCard/StackedDeckCarousel.jsx';
import CustomerMealCard from '../../Components/CustomerMealCard.jsx';

const mealOptionsDemo = consultationDeckOptionsForSlotKey(consultationMeals, 'meal');

export default {
    title: 'Design System/06. Pages/Consultation/CraftedForYouPage',
    component: CraftedForYouPage,
    decorators: withConsultationMobileFrame,
    parameters: {
        layout: 'fullscreen',
        a11y: { config: { rules: [{ id: 'color-contrast', enabled: true }] } },
        docs: {
            description: {
                component:
                    'Customer Crafted for YOU consultation: craft → week duration → manual days (5/6) → **receive meal plan** → daily curation. Mock library data (no adapted-menu API).',
            },
        },
    },
};

/**
 * Embed mode grows with content (no nested overflow / fixed footers) so Storybook
 * mobile viewports can scroll the document.
 */
export const CraftedForYour = {
    name: 'Crafted for your',
    render: () => (
        <CraftedForYouPage
            disableAdaptedMenuFetch
            embedInScrollParent
            pageEyebrow="Your plan"
        />
    ),
};

/**
 * First curation wait — full-screen looping seal, no breakfast/meal overlay.
 * Story id: design-system-06-pages-crafted-for-you--meal-library-loading
 */
export const MealLibraryLoading = {
    name: 'Meal library loading',
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
        docs: {
            description: {
                story: 'Dedicated full-screen wait before daily meal cards. Copy: “Loading your meal library with adapted portions…”',
            },
        },
    },
    render: () => (
        <CraftedForYouPage
            disableAdaptedMenuFetch
            embedInScrollParent
            pageEyebrow="Your plan"
            previewMealLibraryLoading
            initialScreen={4}
            initialCraftKey="full"
            initialWeekDuration={7}
            initialSelectedWeekdays={[1, 2, 3, 4, 5, 6, 7]}
            initialFulfillmentChoice="diy"
        />
    ),
};

/**
 * First curation day after the library is ready — breakfast/mains with no loading overlay.
 */
export const DailyMealPicker = {
    name: 'Daily meal picker',
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
    },
    render: () => (
        <CraftedForYouPage
            disableAdaptedMenuFetch
            embedInScrollParent
            pageEyebrow="Your plan"
            initialScreen={4}
            initialCraftKey="full"
            initialWeekDuration={7}
            initialSelectedWeekdays={[1, 2, 3, 4, 5, 6, 7]}
            initialFulfillmentChoice="diy"
        />
    ),
};

/** Opens on Partner Kitchen / DIY — first consultation screen in the live flow. */
export const ReceiveMealPlan = {
    name: 'Receive meal plan',
    render: () => (
        <CraftedForYouPage
            disableAdaptedMenuFetch
            embedInScrollParent
            pageEyebrow="Your plan"
            initialScreen={1}
        />
    ),
};

/**
 * Isolated meal ribbon — same capped mains as production consultation decks.
 * Story id: design-system-05-templates-pages-crafted-for-you--stacked-deck-consultation-meals
 */
export const StackedDeckConsultationMeals = {
    render: () => {
        const [selectedIds, setSelectedIds] = useState(/** @type {string[]} */ ([]));

        const toggle = (id) => {
            setSelectedIds((prev) => {
                if (prev.includes(id)) {
                    return prev.filter((x) => x !== id);
                }
                if (prev.length >= 2) {
                    return prev;
                }
                return [...prev, id];
            });
        };

        return (
            <div className="w-full px-3 py-4 sm:px-6 sm:py-6">
                <p className="mb-4 font-montserrat text-sm font-bold text-heading">
                    Meals of the Day deck — 6 options, select exactly 2 (mock fixtures)
                </p>
                <div className="w-full rounded-[12px] border border-gray-200 bg-white p-3 shadow-sm sm:p-6">
                    <StackedDeckCarousel
                        title=""
                        meals={mealOptionsDemo}
                        deckScopeKey="story-stacked-deck-consultation"
                        getKey={(m) => m.id}
                        renderCard={(m, _idx, { isFront, deckLayout }) => {
                            const isSelected = selectedIds.includes(m.id);
                            const atLimit = selectedIds.length >= 2;

                            return (
                                <CustomerMealCard
                                    deck
                                    ribbon={deckLayout === 'ribbon'}
                                    deckStackRole={isFront ? 'front' : 'back'}
                                    title={m.title}
                                    imageUrl={m.imageUrl}
                                    imageAlt={m.title}
                                    macros={m.macros}
                                    selected={isSelected}
                                    disabled={!isSelected && atLimit}
                                    vibrantCraftWhenAtLimit={!isSelected && atLimit}
                                    imageLoading={isFront ? 'eager' : 'lazy'}
                                    onToggleSelected={() => toggle(m.id)}
                                    onViewDetails={() => {}}
                                />
                            );
                        }}
                    />
                </div>
            </div>
        );
    },
};
