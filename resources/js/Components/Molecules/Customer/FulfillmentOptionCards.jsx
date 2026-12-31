import { useState } from 'react';
import { router } from '@inertiajs/react';
import Button from '../../Atoms/Button/Button.jsx';
import OnboardingOptionButton from '../../Atoms/Button/OnboardingOptionButton.jsx';
import CategoryBadge from '../../MealSystem/CategoryBadges.jsx';
import OnboardingInlineDescription from '../Onboarding/OnboardingInlineDescription.jsx';

/**
 * @typedef {'partner_kitchen' | 'diy'} FulfillmentChoiceId
 */

/**
 * @param {{ className?: string }} props
 */
function IconKitchen({ className = '' }) {
    return (
        <svg className={className} width={28} height={28} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
                d="M4 10h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10ZM8 10V7a4 4 0 0 1 8 0v3"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/**
 * @param {{ className?: string }} props
 */
function IconDiy({ className = '' }) {
    return (
        <svg className={className} width={28} height={28} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
                d="M4 5h11a2 2 0 0 1 2 2v12H6a2 2 0 0 1-2-2V5ZM17 7h3v12a2 2 0 0 1-2 2h-1M8 9h6M8 13h6"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** @type {Array<{
 *   id: FulfillmentChoiceId;
 *   label: string;
 *   description: string;
 *   highlights: string[];
 *   Icon: (props: { className?: string }) => import('react').ReactNode;
 * }>} */
const FULFILLMENT_OPTIONS = [
    {
        id: 'partner_kitchen',
        label: 'Partner Kitchen',
        description:
            'Portion-controlled meals tailored to your calorie and macro targets, prepared fresh and delivered daily.',
        highlights: [
            'Ready-to-eat fresh meals',
            'Prepared according to your dietary profile',
            'Daily doorstep delivery',
        ],
        Icon: IconKitchen,
    },
    {
        id: 'diy',
        label: 'Cook It Yourself (DIY)',
        description:
            'Full access to detailed daily recipes, precise ingredient gram weights, and aggregated shopping lists.',
        highlights: [
            'Step-by-step recipe instructions',
            'Printable daily menus & shopping lists',
            'Ingredient breakdowns matched to your targets',
        ],
        Icon: IconDiy,
    },
];

/**
 * @param {{ items: string[] }} props
 */
function HighlightList({ items }) {
    return (
        <ul className="mt-2 flex flex-col gap-1.5 px-1 pb-1">
            {items.map((item) => (
                <li key={item} className="flex items-start gap-2 font-body text-sm text-body">
                    <span
                        className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#6E8C47]/15 text-[#5A6B44]"
                        aria-hidden="true"
                    >
                        <svg className="h-2.5 w-2.5" viewBox="0 0 12 12" fill="none">
                            <path
                                d="M2.5 6.2 4.7 8.5 9.5 3.5"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

/**
 * Partner Kitchen + DIY choice — vertical option buttons with expandable details + Next
 * (same interaction pattern as diet protocol).
 *
 * @param {{
 *   deliveryUrl?: string;
 *   recipesUrl?: string;
 *   className?: string;
 *   onContinue?: (choice: FulfillmentChoiceId) => void;
 *   initialSelected?: FulfillmentChoiceId | '';
 *   canAccessPartnerKitchen?: boolean;
 * }} props
 */
export default function FulfillmentOptionCards({
    deliveryUrl = '/checkout/delivery',
    recipesUrl = '/meal-plan/recipes',
    className = '',
    onContinue,
    initialSelected = '',
    canAccessPartnerKitchen = false,
}) {
    const partnerKitchenLocked = canAccessPartnerKitchen !== true;
    const resolvedInitialSelected =
        initialSelected === 'diy' || (initialSelected === 'partner_kitchen' && !partnerKitchenLocked)
            ? initialSelected
            : '';

    /** @type {[FulfillmentChoiceId | '', import('react').Dispatch<import('react').SetStateAction<FulfillmentChoiceId | ''>>]} */
    const [selected, setSelected] = useState(
        /** @type {FulfillmentChoiceId | ''} */ (resolvedInitialSelected),
    );

    const handleNext = () => {
        if (!selected) {
            return;
        }

        if (selected === 'partner_kitchen' && partnerKitchenLocked) {
            return;
        }

        // Consultation receive step: parent owns routing for both choices.
        if (typeof onContinue === 'function') {
            onContinue(selected);
            return;
        }

        if (selected === 'partner_kitchen') {
            router.visit(deliveryUrl);
            return;
        }

        if (selected === 'diy') {
            router.visit(recipesUrl);
        }
    };

    return (
        <>
            <div className={['flex w-full flex-col gap-4', className].join(' ').trim()}>
                <div className="w-full" role="group" aria-label="Receive meal plan options">
                    <div className="flex w-full flex-col gap-2.5">
                        {FULFILLMENT_OPTIONS.map((option) => {
                            const isPartnerKitchen = option.id === 'partner_kitchen';
                            const isLocked = isPartnerKitchen && partnerKitchenLocked;
                            const isSelected = selected === option.id && !isLocked;
                            const descriptionId = `fulfillment-desc-${option.id}`;

                            return (
                                <div key={option.id} className="flex w-full flex-col">
                                    <div className="relative w-full">
                                        <OnboardingOptionButton
                                            label={option.label}
                                            detail={
                                                isPartnerKitchen && !partnerKitchenLocked ? 'Admin Preview' : null
                                            }
                                            selected={isSelected}
                                            disabled={isLocked}
                                            onSelect={isLocked ? undefined : () => setSelected(option.id)}
                                            icon={<option.Icon />}
                                            describedBy={descriptionId}
                                            className={isLocked ? 'pointer-events-none pr-28' : ''}
                                        />
                                        {isLocked ? (
                                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                                                <CategoryBadge label="Coming Soon" />
                                            </span>
                                        ) : null}
                                    </div>
                                    <div
                                        className={[
                                            'grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
                                            isSelected ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                                        ].join(' ')}
                                        aria-hidden={!isSelected}
                                    >
                                        <div className="min-h-0 overflow-hidden">
                                            <OnboardingInlineDescription id={descriptionId}>
                                                {option.description}
                                            </OnboardingInlineDescription>
                                            <HighlightList items={option.highlights} />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {selected ? (
                    <div className="pt-1">
                        <Button
                            type="button"
                            variant="primary"
                            size="md"
                            label="Next"
                            onClick={handleNext}
                            className="w-full tracking-[0.08em]"
                        />
                    </div>
                ) : null}
            </div>
        </>
    );
}
