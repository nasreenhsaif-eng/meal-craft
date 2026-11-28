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
 * Period Tracker section tabs — same icon+label chrome as {@link CustomerAppBottomNav}
 * (soft green wash when active; not Button ghost / not circular rings).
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
            className={['flex w-full items-stretch justify-between gap-0.5', className].join(' ').trim()}
            role="tablist"
            aria-label="Period Tracker"
        >
            {TABS.map((tab) => {
                const selected = activeTab === tab.id;
                const Icon = tab.Icon;

                return (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-label={tab.label}
                        onClick={() => onSelectTab(tab.id)}
                        className={[
                            'flex min-h-[3.5rem] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[12px] px-0.5 py-1.5',
                            'font-montserrat text-[9px] font-bold uppercase tracking-[0.04em] sm:text-[10px] sm:tracking-[0.06em]',
                            'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44]/35 focus-visible:ring-offset-2',
                            selected
                                ? 'bg-[#5A6B44]/10 text-[#5A6B44]'
                                : 'text-[#6B7280] hover:bg-surface-soft hover:text-[#374151]',
                        ].join(' ')}
                    >
                        <Icon className="shrink-0" />
                        <span>{tab.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
