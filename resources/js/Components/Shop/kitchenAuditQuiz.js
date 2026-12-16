export const KITCHEN_QUIZ_OLIVE = '#688744';
export const KITCHEN_QUIZ_AMBER = '#D49B2A';
export const KITCHEN_QUIZ_RED = '#D94848';
export const KITCHEN_AUDIT_MAX_SCORE = 8;

/**
 * @typedef {'a' | 'b' | 'c'} KitchenAuditOptionId
 * @typedef {{ id: KitchenAuditOptionId, label: string, points: number, swapKey: string | null }} KitchenAuditOption
 * @typedef {{ id: string, step: number, topic: string, question: string, image: string, imageAlt: string, options: KitchenAuditOption[] }} KitchenAuditQuestion
 * @typedef {{ swapKey: string, name: string, detail: string, image: string, imageAlt: string }} KitchenAuditSwap
 * @typedef {Record<string, KitchenAuditOptionId>} KitchenAuditAnswers
 */

/** @type {KitchenAuditQuestion[]} */
export const KITCHEN_AUDIT_QUESTIONS = [
    {
        id: 'scratch',
        step: 1,
        topic: 'The Scratch Inspection',
        question: 'Does your favorite non-stick pan look like this?',
        image: '/images/kitchen-guide/scratched-nonstick-pan.jpg',
        imageAlt: 'A black non-stick pan with a scratched and peeling coating',
        options: [
            { id: 'a', label: "Yes, it's scratched / peeling", points: 0, swapKey: 'cookware' },
            { id: 'b', label: "It's old but looks okay", points: 1, swapKey: 'cookware' },
            { id: 'c', label: 'No, I use cast iron / stainless', points: 2, swapKey: null },
        ],
    },
    {
        id: 'board',
        step: 2,
        topic: 'The Cutting Board Check',
        question: 'What is your primary chopping surface?',
        image: '/images/kitchen-guide/chopping-surfaces.jpg',
        imageAlt: 'A scratched plastic board, a glass board, and a wooden board',
        options: [
            { id: 'a', label: 'Scratched Plastic', points: 0, swapKey: 'cutting-board' },
            { id: 'b', label: 'Glass / Marble', points: 1, swapKey: 'cutting-board' },
            { id: 'c', label: 'Wood or Bamboo', points: 2, swapKey: null },
        ],
    },
    {
        id: 'utensils',
        step: 3,
        topic: 'Cooking Utensils',
        question: 'What tools touch your hot pans most often?',
        image: '/images/kitchen-guide/cooking-utensils.jpg',
        imageAlt: 'A melted black plastic spatula, a metal spatula, and a wooden spoon',
        options: [
            { id: 'a', label: 'Black plastic / melted nylon', points: 0, swapKey: 'wooden-utensils' },
            { id: 'b', label: 'Metal utensils on non-stick', points: 0, swapKey: 'wooden-utensils' },
            { id: 'c', label: 'Wood, bamboo, or food-grade silicone', points: 2, swapKey: null },
        ],
    },
    {
        id: 'storage',
        step: 4,
        topic: 'The Storage Solution',
        question: 'How do you reheat your leftovers?',
        image: '/images/kitchen-guide/leftover-storage.jpg',
        imageAlt: 'Leftovers in a plastic tub beside leftovers in a glass container',
        options: [
            { id: 'a', label: 'Microwave in plastic', points: 0, swapKey: 'food-storage' },
            { id: 'b', label: 'Plastic container (lid off)', points: 1, swapKey: 'food-storage' },
            { id: 'c', label: 'Always Glass or Ceramic', points: 2, swapKey: null },
        ],
    },
];

/** Canonical kit order. Flagged swaps keep this order. */
export const KITCHEN_AUDIT_SWAPS = [
    {
        swapKey: 'wooden-utensils',
        name: 'Wooden Utensil Set',
        detail: 'Heat-safe wood that will not melt into a hot pan or scratch the surface.',
        image: '/images/kitchen-guide/wooden-utensil-set.jpg',
        imageAlt: 'A wooden spoon, spatula, and fork on linen',
    },
    {
        swapKey: 'cookware',
        name: 'Cast Iron Skillet',
        detail: 'A bare-iron pan with no PFAS coating to peel into your food.',
        image: '/images/kitchen-guide/cast-iron-skillet.jpg',
        imageAlt: 'An empty seasoned cast iron skillet',
    },
    {
        swapKey: 'cutting-board',
        name: 'Wood / Bamboo Cutting Board',
        detail: 'A natural board that stays free of scratched plastic.',
        image: '/images/kitchen-guide/wood-cutting-board.jpg',
        imageAlt: 'A thick wood cutting board with fresh herbs',
    },
    {
        swapKey: 'food-storage',
        name: 'Glass Storage Containers',
        detail: 'Reheat leftovers in glass so plastic never goes in the microwave.',
        image: '/images/kitchen-guide/glass-storage.jpg',
        imageAlt: 'Two glass containers filled with roasted vegetables',
    },
];

export const KITCHEN_AUDIT_INTRO = {
    title: 'MEAL CRAFT NON-TOXIC KITCHEN GUIDE',
    subtitle: 'Your tools matter as much as your ingredients.',
    calloutHeading: 'What does "Non-Toxic" mean?',
    calloutBody:
        'Non-toxic means avoiding materials that leach harmful substances into your food. Common culprits include PFAS (found in Teflon), Phthalates, and Lead — chemicals linked to hormone disruption and long-term health issues.',
    quizHeading: 'Kitchen Audit Quiz',
    quizSubtext: '4 quick questions to rate your kitchen safety',
};

const COMPLETE_KIT_HEADING = 'Your Complete Non-Toxic Kit';
const ESSENTIAL_SWAPS_HEADING = 'Essential Tool Swaps';

/**
 * @param {number} score
 * @returns {{ id: string, name: string, message: string, color: string }}
 */
export function kitchenAuditBand(score) {
    if (score >= 7) {
        return {
            id: 'pro',
            name: 'Non-Toxic Pro',
            message: 'Your kitchen is a safe haven! You are crafting a truly healthy home.',
            color: KITCHEN_QUIZ_OLIVE,
        };
    }

    if (score >= 4) {
        return {
            id: 'getting-there',
            name: 'Getting There',
            message: "Good start! You've avoided the worst, but there is room for improvement.",
            color: KITCHEN_QUIZ_AMBER,
        };
    }

    return {
        id: 'toxic-alert',
        name: 'Toxic Alert',
        message: 'High priority! Your kitchen needs a detox to protect your hormonal health.',
        color: KITCHEN_QUIZ_RED,
    };
}

/**
 * @param {KitchenAuditQuestion} question
 * @param {KitchenAuditOptionId | undefined} optionId
 * @returns {KitchenAuditOption | null}
 */
function selectedOption(question, optionId) {
    if (!optionId) {
        return null;
    }

    return question.options.find((option) => option.id === optionId) ?? null;
}

/**
 * @param {KitchenAuditAnswers} answers
 * @returns {{
 *   score: number,
 *   maxScore: number,
 *   band: { id: string, name: string, message: string, color: string },
 *   heading: string,
 *   swaps: KitchenAuditSwap[],
 * }}
 */
export function buildKitchenAuditResult(answers) {
    let score = 0;
    /** @type {Set<string>} */
    const flagged = new Set();

    KITCHEN_AUDIT_QUESTIONS.forEach((question) => {
        const option = selectedOption(question, answers[question.id]);

        if (!option) {
            return;
        }

        score += option.points;

        if (option.swapKey) {
            flagged.add(option.swapKey);
        }
    });

    const perfect = score === KITCHEN_AUDIT_MAX_SCORE;

    return {
        score,
        maxScore: KITCHEN_AUDIT_MAX_SCORE,
        band: kitchenAuditBand(score),
        heading: perfect ? COMPLETE_KIT_HEADING : ESSENTIAL_SWAPS_HEADING,
        swaps: perfect ? KITCHEN_AUDIT_SWAPS : KITCHEN_AUDIT_SWAPS.filter((swap) => flagged.has(swap.swapKey)),
    };
}

/**
 * @param {KitchenAuditSwap} swap
 * @param {Array<{ swap_key?: string }>} products
 */
export function matchKitchenSwapProduct(swap, products) {
    return (products ?? []).find((product) => product?.swap_key === swap.swapKey) ?? null;
}

/**
 * Shop Now on a quiz result opens Non-Toxic Kitchenware, and the matching product when we know it.
 *
 * @param {string | null | undefined} slug
 * @returns {string}
 */
export function kitchenwareShopHref(slug) {
    const base = '/shop?category=non-toxic-kitchenware';

    return slug ? `${base}#product-${slug}` : base;
}
