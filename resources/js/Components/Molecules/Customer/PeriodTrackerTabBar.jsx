import Button from '../../Atoms/Button.jsx';
import {
    IconPeriodAnalysis,
    IconPeriodBrain,
    IconPeriodExercise,
    IconPeriodFood,
} from '../../Atoms/SvgIcons.jsx';

/**
 * @typedef {'analysis' | 'food' | 'exercise' | 'brain'} PeriodTrackerTabId
 */

const TABS = /** @type {const} */ ([
    { id: 'analysis', label: 'Analysis', Icon: IconPeriodAnalysis },
    { id: 'food', label: 'Food', Icon: IconPeriodFood },
    { id: 'exercise', label: 'Exercise', Icon: IconPeriodExercise },
    { id: 'brain', label: 'Brain', Icon: IconPeriodBrain },
]);

/**
 * Period Tracker section tabs — Button primary (selected) / tab (idle), stacked icon+label.
 *
 * Icons from Figma Meal Craft App → Initial Prototype → Analysis food brain exercise.
 *
 * @param {object} props
 * @param {PeriodTrackerTabId} props.activeTab
 * @param {(tabId: PeriodTrackerTabId) => void} props.onSelectTab
 * @param {string} [props.className]
 */
export default function PeriodTrackerTabBar({ activeTab, onSelectTab, className = '' }) {
    return (
        <div
            className={[
                'flex w-full gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
                className,
            ]
                .join(' ')
                .trim()}
            role="tablist"
            aria-label="Period Tracker"
        >
            {TABS.map((tab) => {
                const selected = activeTab === tab.id;
                const Icon = tab.Icon;

                return (
                    <Button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-label={tab.label}
                        variant={selected ? 'primary' : 'tab'}
                        size="sm"
                        className="h-auto min-h-[3.5rem] shrink-0 flex-col gap-0.5 px-4 py-1.5 text-[10px] tracking-[0.06em]"
                        onClick={() => onSelectTab(tab.id)}
                    >
                        <Icon className="shrink-0" />
                        <span>{tab.label}</span>
                    </Button>
                );
            })}
        </div>
    );
}
