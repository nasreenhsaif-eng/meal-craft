import { useState } from 'react';
import PeriodTrackerTabBar from './PeriodTrackerTabBar.jsx';

export default {
    title: 'Design System/03. Molecules/Customer/PeriodTrackerTabBar',
    component: PeriodTrackerTabBar,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component:
                    'Period Tracker section tabs (Analysis / Food / Exercise / Brain). Same icon+label chrome as CustomerAppBottomNav — soft green wash when active. Not Button `ghost`. Icons from Figma Initial Prototype → Analysis food brain exercise.',
            },
        },
    },
};

/**
 * @param {{ activeTab: 'analysis' | 'food' | 'exercise' | 'brain' }} props
 */
function TabBarPreview({ activeTab: initial }) {
    const [activeTab, setActiveTab] = useState(initial);

    return (
        <div className="mx-auto w-full max-w-[28rem] bg-surface-soft p-4">
            <PeriodTrackerTabBar activeTab={activeTab} onSelectTab={setActiveTab} />
        </div>
    );
}

export const AnalysisActive = {
    name: 'Analysis active',
    render: () => <TabBarPreview activeTab="analysis" />,
};

export const FoodActive = {
    name: 'Food active',
    render: () => <TabBarPreview activeTab="food" />,
};

export const ExerciseActive = {
    name: 'Exercise active',
    render: () => <TabBarPreview activeTab="exercise" />,
};

export const BrainActive = {
    name: 'Brain active',
    render: () => <TabBarPreview activeTab="brain" />,
};
