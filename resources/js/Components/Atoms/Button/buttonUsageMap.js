/**
 * App-wide CTA inventory for Storybook Usage Map.
 * Each entry is one distinct screen + label for a design-system control type.
 *
 * @typedef {'primary' | 'reversed' | 'secondary' | 'ghost' | 'tab' | 'onboardingOption' | 'textLink' | 'nav' | 'icon'} ButtonUsageType
 *
 * @typedef {{
 *   type: ButtonUsageType;
 *   screen: string;
 *   path: string;
 *   label: string;
 *   size?: 'md' | 'sm';
 *   selected?: boolean;
 *   detail?: string;
 *   note?: string;
 * }} ButtonUsageEntry
 */

/** @type {ButtonUsageEntry[]} */
export const BUTTON_USAGE_MAP = [
    // —— Primary ——
    { type: 'primary', screen: 'Landing', path: 'Pages/Landing/LandingPage.jsx', label: 'Get Started', size: 'md' },
    { type: 'primary', screen: 'Auth / Welcome', path: 'Pages/Auth/WelcomePage.jsx', label: 'Continue', size: 'md' },
    { type: 'primary', screen: 'Auth / Login', path: 'Pages/Auth/LoginPage.jsx', label: 'Sign In', size: 'md' },
    { type: 'primary', screen: 'Auth / Join', path: 'Pages/Auth/JoinPage.jsx', label: 'Create account', size: 'md' },
    { type: 'primary', screen: 'Onboarding / Gender', path: 'Pages/Onboarding/Gender.jsx', label: 'Continue', size: 'md' },
    { type: 'primary', screen: 'Onboarding / Diet Protocol', path: 'Pages/Onboarding/DietProtocol.jsx', label: 'Next', size: 'md' },
    { type: 'primary', screen: 'Onboarding / Activity', path: 'Pages/Onboarding/Activity.jsx', label: 'Next', size: 'md' },
    { type: 'primary', screen: 'Receive / Fulfillment', path: 'Components/Molecules/Customer/FulfillmentOptionCards.jsx', label: 'Next', size: 'md' },
    { type: 'primary', screen: 'App / Home', path: 'Pages/App/Home.jsx', label: 'Choose your meals', size: 'md' },
    { type: 'primary', screen: 'Checkout / Payment', path: 'Pages/Checkout/Payment.jsx', label: 'Make a payment', size: 'md' },
    { type: 'primary', screen: 'Crafted For You', path: 'Pages/Consultation/CraftedForYouPage.jsx', label: 'Continue', size: 'md' },
    { type: 'primary', screen: 'Meal Library', path: 'Pages/MealLibrary/MealLibraryPage.jsx', label: 'Create meal', size: 'sm' },
    { type: 'primary', screen: 'Meal Library modal', path: 'Pages/MealLibrary/MealLibraryPage.jsx', label: 'Save meal', size: 'sm' },
    { type: 'primary', screen: 'Ingredients Library', path: 'Pages/IngredientsLibrary/IngredientsLibraryPage.jsx', label: 'Save ingredient', size: 'sm' },
    { type: 'primary', screen: 'Active Phase card', path: 'Components/Molecules/Onboarding/ActivePhaseCard.jsx', label: 'Generate my luteal meal plan', size: 'md' },

    // —— Reversed ——
    {
        type: 'reversed',
        screen: 'Landing / Contact',
        path: 'Pages/Landing/LandingPage.jsx',
        label: 'Chat with AI Agent ›',
        size: 'md',
        note: 'Shown on bg-brand-primary strip',
    },
    {
        type: 'reversed',
        screen: 'Landing / Contact',
        path: 'Pages/Landing/LandingPage.jsx',
        label: 'Chat with a Customer Service Agent',
        size: 'md',
        note: 'Shown on bg-brand-primary strip',
    },

    // —— Secondary ——
    {
        type: 'secondary',
        screen: 'Period Tracker',
        path: 'Pages/App/PeriodTracker.jsx',
        label: 'Edit Cycle',
        size: 'md',
        note: 'Cycle Sync customers only',
    },
    {
        type: 'secondary',
        screen: 'Period Tracker',
        path: 'Pages/App/PeriodTracker.jsx',
        label: 'Track your period',
        size: 'md',
        note: 'Shown when the customer did not choose Cycle Sync',
    },
    { type: 'secondary', screen: 'Auth / Portal Choice', path: 'Pages/Auth/PortalChoicePage.jsx', label: 'Customer portal', size: 'md' },
    { type: 'secondary', screen: 'Admin / Dashboard', path: 'Pages/Admin/Dashboard.jsx', label: 'Open meal library', size: 'sm' },
    { type: 'secondary', screen: 'Meal Tiers Library', path: 'Pages/MealTiersLibrary/MealTiersLibraryPage.jsx', label: 'Copy all from Meal Library', size: 'sm' },
    { type: 'secondary', screen: 'CSV Uploader', path: 'Components/CSVUploader.jsx', label: 'Upload CSV', size: 'sm' },
    { type: 'secondary', screen: 'Protocol meal slot', path: 'Components/Consultation/ProtocolMealSlotCard.jsx', label: 'Swap', size: 'sm' },
    {
        type: 'secondary',
        screen: 'Customer meal card',
        path: 'Components/CustomerMealCard.jsx',
        label: 'Selected',
        size: 'sm',
        note: 'Selected CRAFT / state uses secondary wash',
    },

    // —— Ghost ——
    { type: 'ghost', screen: 'Modal footer', path: 'Components/Atoms/Button/Button.stories.jsx', label: 'Cancel', size: 'sm' },
    { type: 'ghost', screen: 'Auth / Sign out', path: 'Pages/Auth/SignOutPage.jsx', label: 'Stay signed in', size: 'md' },
    { type: 'ghost', screen: 'Checkout / Payment', path: 'Pages/Checkout/Payment.jsx', label: 'Close', size: 'md' },
    { type: 'ghost', screen: 'Meal Library modal', path: 'Pages/MealLibrary/MealLibraryPage.jsx', label: 'Cancel', size: 'sm' },
    { type: 'ghost', screen: 'Favourites', path: 'Pages/App/Favourites.jsx', label: 'Close', size: 'md' },
    { type: 'ghost', screen: 'My Tools', path: 'Pages/App/MyTools.jsx', label: 'Clear shopping list', size: 'sm' },

    // —— Tab (idle chip; selected uses primary) ——
    // Meal Browse Tabs
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Breakfast', size: 'sm', selected: true },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Chicken', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Beef', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Fish', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Liver', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Vegan', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Side salad', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Chia pudding', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Dessert', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Soup', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Main salad', size: 'sm' },
    { type: 'tab', screen: 'Meal Browse Tabs', path: 'Components/MealBrowseTabs.jsx', label: 'Base recipe', size: 'sm' },
    // Calorie tier tabs
    { type: 'tab', screen: 'Calorie tier tabs', path: 'Components/MealCalorieTierTabs.jsx', label: '400', size: 'sm' },
    { type: 'tab', screen: 'Calorie tier tabs', path: 'Components/MealCalorieTierTabs.jsx', label: '500', size: 'sm', selected: true },
    { type: 'tab', screen: 'Calorie tier tabs', path: 'Components/MealCalorieTierTabs.jsx', label: '550', size: 'sm' },
    { type: 'tab', screen: 'Calorie tier tabs', path: 'Components/MealCalorieTierTabs.jsx', label: '600', size: 'sm' },
    { type: 'tab', screen: 'Calorie tier tabs', path: 'Components/MealCalorieTierTabs.jsx', label: '700', size: 'sm' },
    { type: 'tab', screen: 'Calorie tier tabs', path: 'Components/MealCalorieTierTabs.jsx', label: '800', size: 'sm' },
    // My Tools
    { type: 'tab', screen: 'My Tools', path: 'Pages/App/MyTools.jsx', label: 'Meal plan', size: 'sm' },
    { type: 'tab', screen: 'My Tools', path: 'Pages/App/MyTools.jsx', label: 'Period Tracker', size: 'sm' },
    { type: 'tab', screen: 'My Tools', path: 'Pages/App/MyTools.jsx', label: 'Shopping list', size: 'sm', selected: true },
    { type: 'tab', screen: 'My Tools', path: 'Pages/App/MyTools.jsx', label: 'Daily targets', size: 'sm' },
    { type: 'tab', screen: 'My Tools', path: 'Pages/App/MyTools.jsx', label: 'Body & plan', size: 'sm' },
    // Period Tracker section tabs (PeriodTrackerTabBar — icon+label Button primary/tab)
    {
        type: 'tab',
        screen: 'Period Tracker',
        path: 'Components/Molecules/Customer/PeriodTrackerTabBar.jsx',
        label: 'Analysis',
        size: 'sm',
        selected: true,
        note: 'Icon+label Button tabs — selected = primary (solid green), idle = tab',
    },
    { type: 'tab', screen: 'Period Tracker', path: 'Components/Molecules/Customer/PeriodTrackerTabBar.jsx', label: 'Food', size: 'sm' },
    { type: 'tab', screen: 'Period Tracker', path: 'Components/Molecules/Customer/PeriodTrackerTabBar.jsx', label: 'Exercise', size: 'sm' },
    { type: 'tab', screen: 'Period Tracker', path: 'Components/Molecules/Customer/PeriodTrackerTabBar.jsx', label: 'Brain', size: 'sm' },
    // Day nutritional summary
    { type: 'tab', screen: 'Day nutritional summary', path: 'Components/Consultation/DayNutritionalSummaryPanel.jsx', label: 'Meals', size: 'sm', selected: true },
    { type: 'tab', screen: 'Day nutritional summary', path: 'Components/Consultation/DayNutritionalSummaryPanel.jsx', label: 'Macros', size: 'sm' },
    { type: 'tab', screen: 'Day nutritional summary', path: 'Components/Consultation/DayNutritionalSummaryPanel.jsx', label: 'Micros', size: 'sm' },
    { type: 'tab', screen: 'Day nutritional summary', path: 'Components/Consultation/DayNutritionalSummaryPanel.jsx', label: 'Allergy', size: 'sm' },
    // Meal Plan Library weekday scheduler
    { type: 'tab', screen: 'Meal Plan Library / days', path: 'Pages/MealPlanLibrary/MealPlanLibraryPage.jsx', label: 'Sun', size: 'sm', selected: true },
    { type: 'tab', screen: 'Meal Plan Library / days', path: 'Pages/MealPlanLibrary/MealPlanLibraryPage.jsx', label: 'Mon', size: 'sm' },
    { type: 'tab', screen: 'Meal Plan Library / days', path: 'Pages/MealPlanLibrary/MealPlanLibraryPage.jsx', label: 'Tue', size: 'sm' },
    { type: 'tab', screen: 'Meal Plan Library / days', path: 'Pages/MealPlanLibrary/MealPlanLibraryPage.jsx', label: 'Wed', size: 'sm' },
    { type: 'tab', screen: 'Meal Plan Library / days', path: 'Pages/MealPlanLibrary/MealPlanLibraryPage.jsx', label: 'Thu', size: 'sm' },
    { type: 'tab', screen: 'Meal Plan Library / days', path: 'Pages/MealPlanLibrary/MealPlanLibraryPage.jsx', label: 'Fri', size: 'sm' },
    { type: 'tab', screen: 'Meal Plan Library / days', path: 'Pages/MealPlanLibrary/MealPlanLibraryPage.jsx', label: 'Sat', size: 'sm' },
    // Crafted For You business side choice
    { type: 'tab', screen: 'Crafted For You / sides', path: 'Pages/Consultation/CraftedForYouPage.jsx', label: 'Side Salad', size: 'sm', selected: true },
    { type: 'tab', screen: 'Crafted For You / sides', path: 'Pages/Consultation/CraftedForYouPage.jsx', label: 'Dessert', size: 'sm' },
    { type: 'tab', screen: 'Crafted For You / sides', path: 'Pages/Consultation/CraftedForYouPage.jsx', label: 'Soup', size: 'sm' },
    // Admin customer profiles
    { type: 'tab', screen: 'Admin / Customer profiles', path: 'Pages/Admin/CustomerProfiles.jsx', label: 'Contact', size: 'sm', selected: true },
    { type: 'tab', screen: 'Admin / Customer profiles', path: 'Pages/Admin/CustomerProfiles.jsx', label: 'Body & plan', size: 'sm' },
    { type: 'tab', screen: 'Admin / Customer profiles', path: 'Pages/Admin/CustomerProfiles.jsx', label: 'Subscription', size: 'sm' },

    // —— Onboarding option rows ——
    {
        type: 'onboardingOption',
        screen: 'Onboarding / Diet Protocol',
        path: 'Pages/Onboarding/DietProtocol.jsx',
        label: 'Cycle Sync Nutrition for Women',
        selected: true,
    },
    {
        type: 'onboardingOption',
        screen: 'Onboarding / Diet Protocol',
        path: 'Pages/Onboarding/DietProtocol.jsx',
        label: 'Balanced Anti-Inflammatory',
    },
    {
        type: 'onboardingOption',
        screen: 'Onboarding / Activity',
        path: 'Pages/Onboarding/Activity.jsx',
        label: 'Lightly active',
        selected: true,
    },
    {
        type: 'onboardingOption',
        screen: 'Onboarding / Gender',
        path: 'Pages/Onboarding/Gender.jsx',
        label: 'Female',
        selected: true,
        note: 'Centered option row',
    },
    {
        type: 'onboardingOption',
        screen: 'Onboarding / Gender',
        path: 'Pages/Onboarding/Gender.jsx',
        label: 'Male',
        note: 'Centered option row',
    },
    {
        type: 'onboardingOption',
        screen: 'What’s Your Craft',
        path: 'Pages/Consultation/CraftedForYouPage.jsx',
        label: 'Full Craft',
        selected: true,
    },
    {
        type: 'onboardingOption',
        screen: 'What’s Your Craft',
        path: 'Pages/Consultation/CraftedForYouPage.jsx',
        label: 'Afternoon Craft',
    },
    {
        type: 'onboardingOption',
        screen: 'Receive / Fulfillment',
        path: 'Components/Molecules/Customer/FulfillmentOptionCards.jsx',
        label: 'Partner Kitchen',
        selected: true,
    },
    {
        type: 'onboardingOption',
        screen: 'Plan length',
        path: 'Pages/Consultation/CraftedForYouPage.jsx',
        label: '1 week',
        detail: 'AED 420',
        selected: true,
    },
    {
        type: 'onboardingOption',
        screen: 'Protocol mode',
        path: 'Components/Molecules/Onboarding/ProtocolModeSelector.jsx',
        label: 'Meals only',
        selected: true,
    },

    // —— Text links ——
    { type: 'textLink', screen: 'Auth / Login', path: 'Pages/Auth/LoginPage.jsx', label: 'Forgot Password?' },
    { type: 'textLink', screen: 'Auth / Login', path: 'Pages/Auth/LoginPage.jsx', label: 'Sign up' },
    { type: 'textLink', screen: 'Auth / Join', path: 'Pages/Auth/JoinPage.jsx', label: 'Sign in' },
    { type: 'textLink', screen: 'Partner kitchen card', path: 'Components/Checkout/PartnerKitchenCard.jsx', label: 'View details' },
    { type: 'textLink', screen: 'Admin / Partner pricing', path: 'Pages/Admin/PartnerKitchenPricing.jsx', label: 'Edit rates' },

    // —— Nav / footer (rendered as live molecules in stories) ——
    { type: 'nav', screen: 'Admin sidebar', path: 'Components/Atoms/Button/NavButton.jsx', label: 'Meal Library' },
    { type: 'nav', screen: 'Customer app footer', path: 'Components/Molecules/Customer/CustomerAppBottomNav.jsx', label: 'Tools' },

    // —— Icon buttons ——
    { type: 'icon', screen: 'Meal Library view toggle', path: 'Pages/MealLibrary/MealLibraryPage.jsx', label: 'Grid view' },
    { type: 'icon', screen: 'Meal Library view toggle', path: 'Pages/MealLibrary/MealLibraryPage.jsx', label: 'List view' },
    { type: 'icon', screen: 'Admin meal card', path: 'Components/AdminMealCard.jsx', label: 'Edit meal' },
    { type: 'icon', screen: 'Admin meal card', path: 'Components/AdminMealCard.jsx', label: 'Delete meal', note: 'danger intent' },
];

/**
 * @param {ButtonUsageType} type
 * @returns {ButtonUsageEntry[]}
 */
export function usagesForType(type) {
    return BUTTON_USAGE_MAP.filter((entry) => entry.type === type);
}

/**
 * Group consecutive entries that share the same screen + path.
 *
 * @param {ButtonUsageEntry[]} entries
 * @returns {{ screen: string; path: string; note?: string; items: ButtonUsageEntry[] }[]}
 */
export function groupUsagesByScreen(entries) {
    /** @type {{ screen: string; path: string; note?: string; items: ButtonUsageEntry[] }[]} */
    const groups = [];

    for (const entry of entries) {
        const last = groups[groups.length - 1];
        if (last && last.screen === entry.screen && last.path === entry.path) {
            last.items.push(entry);
            if (entry.note && !last.note) {
                last.note = entry.note;
            }
            continue;
        }

        groups.push({
            screen: entry.screen,
            path: entry.path,
            note: entry.note,
            items: [entry],
        });
    }

    return groups;
}

/**
 * @param {ButtonUsageEntry} entry
 */
function buttonIdentityKey(entry) {
    return [entry.label, entry.size ?? 'md', entry.selected ? 'on' : 'off', entry.detail ?? ''].join('::');
}

/**
 * One row per distinct button (label / size / selected / detail), with every screen that uses it.
 *
 * @param {ButtonUsageEntry[]} entries
 * @returns {{
 *   label: string;
 *   size?: 'md' | 'sm';
 *   selected?: boolean;
 *   detail?: string;
 *   note?: string;
 *   locations: { screen: string; path: string; note?: string }[];
 * }[]}
 */
export function groupUsagesByButton(entries) {
    /** @type {Map<string, ReturnType<typeof groupUsagesByButton>[number]>} */
    const byKey = new Map();

    for (const entry of entries) {
        const key = buttonIdentityKey(entry);
        const existing = byKey.get(key);

        if (!existing) {
            byKey.set(key, {
                label: entry.label,
                size: entry.size,
                selected: entry.selected,
                detail: entry.detail,
                note: entry.note,
                locations: [{ screen: entry.screen, path: entry.path, note: entry.note }],
            });
            continue;
        }

        const alreadyListed = existing.locations.some(
            (location) => location.screen === entry.screen && location.path === entry.path,
        );

        if (!alreadyListed) {
            existing.locations.push({ screen: entry.screen, path: entry.path, note: entry.note });
        }

        if (entry.note && !existing.note) {
            existing.note = entry.note;
        }
    }

    return [...byKey.values()];
}
