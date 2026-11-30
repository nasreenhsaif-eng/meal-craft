import { useState } from 'react';
import Button from './Button.jsx';
import OnboardingOptionButton from './OnboardingOptionButton.jsx';
import NavButton from './NavButton.jsx';
import TextLink from '../TextLink.jsx';
import RoundIconButton from '../Icons/RoundIconButton.jsx';
import { IconDelete, IconEdit, IconLayoutGrid, IconLayoutList } from '../SvgIcons.jsx';
import CustomerAppBottomNav from '../../Molecules/Customer/CustomerAppBottomNav.jsx';
import PeriodTrackerTabBar from '../../Molecules/Customer/PeriodTrackerTabBar.jsx';
import { groupUsagesByButton, groupUsagesByScreen, usagesForType } from './buttonUsageMap.js';

/**
 * @param {{ locations: { screen: string; path: string; note?: string }[] }} props
 */
function UsedOnList({ locations }) {
    return (
        <ul className="m-0 list-none space-y-1.5 p-0">
            {locations.map((location) => (
                <li key={`${location.screen}-${location.path}`} className="min-w-0">
                    <p className="m-0 font-montserrat text-xs font-semibold text-heading">{location.screen}</p>
                    <p className="m-0 font-mono text-[11px] text-neutral-500">{location.path}</p>
                    {location.note ? <p className="m-0 mt-0.5 text-[11px] text-neutral-500">{location.note}</p> : null}
                </li>
            ))}
        </ul>
    );
}

/**
 * @param {{
 *   title: string;
 *   description: string;
 *   groups: ReturnType<typeof groupUsagesByButton>;
 *   renderControl: (group: ReturnType<typeof groupUsagesByButton>[number]) => import('react').ReactNode;
 *   controlClassName?: string;
 * }} props
 */
function UsageMapByButton({ title, description, groups, renderControl, controlClassName = '' }) {
    return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
            <header>
                <h2 className="m-0 font-montserrat text-xl font-bold text-heading">{title}</h2>
                <p className="m-0 mt-1 text-sm text-body">{description}</p>
            </header>
            {groups.map((group) => (
                <section
                    key={[group.label, group.size ?? 'md', group.selected ? 'on' : 'off', group.detail ?? ''].join('::')}
                    className="flex flex-col gap-3 border-b border-neutral-200 pb-6 last:border-b-0 last:pb-0"
                >
                    <div className={`flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center ${controlClassName}`.trim()}>
                        {renderControl(group)}
                    </div>
                    <div>
                        <p className="m-0 mb-1.5 font-montserrat text-[10px] font-bold uppercase tracking-[0.12em] text-form-label">
                            Used on
                        </p>
                        <UsedOnList locations={group.locations} />
                    </div>
                </section>
            ))}
        </div>
    );
}

/**
 * @param {{
 *   type: import('./buttonUsageMap.js').ButtonUsageType;
 *   title: string;
 *   description: string;
 *   renderControl?: (group: ReturnType<typeof groupUsagesByButton>[number]) => import('react').ReactNode;
 *   controlClassName?: string;
 * }} props
 */
function UsageMapStory({ type, title, description, renderControl, controlClassName }) {
    const groups = groupUsagesByButton(usagesForType(type));

    return (
        <UsageMapByButton
            title={title}
            description={description}
            groups={groups}
            controlClassName={controlClassName}
            renderControl={
                renderControl ??
                ((group) => (
                    <Button
                        label={group.label}
                        variant={
                            type === 'tab'
                                ? group.selected
                                    ? 'primary'
                                    : 'tab'
                                : /** @type {'primary' | 'reversed' | 'secondary' | 'ghost'} */ (type)
                        }
                        size={group.size ?? 'md'}
                    />
                ))
            }
        />
    );
}

export default {
    title: 'Design System/02. Atoms/Button/Usage Map',
    parameters: {
        layout: 'fullscreen',
        canvasBackground: 'white',
        docs: {
            description: {
                component:
                    'App-wide inventory of Meal Craft CTAs by design-system type. Each distinct button is shown once with the screens that use it. ' +
                    'Atom playgrounds live under Design System/02. Atoms/Button/Button.',
            },
        },
    },
};

export const Primary = {
    name: 'Primary',
    render: () => (
        <UsageMapStory
            type="primary"
            title="Primary"
            description="Solid brand green — each label once, with every screen that uses it listed underneath."
        />
    ),
};

export const Reversed = {
    name: 'Reversed',
    render: () => (
        <UsageMapStory
            type="reversed"
            title="Reversed"
            description="White fill + brand border — Landing contact strip on bg-brand-primary."
            controlClassName="rounded-[12px] bg-brand-primary p-4"
        />
    ),
};

export const Secondary = {
    name: 'Secondary',
    render: () => (
        <UsageMapStory
            type="secondary"
            title="Secondary"
            description="Brand-primary wash (`/10` → `/20` → `/30`) — quieter actions and selected meal-card state."
        />
    ),
};

export const Ghost = {
    name: 'Ghost',
    render: () => (
        <UsageMapStory
            type="ghost"
            title="Ghost"
            description="Transparent green text — Cancel, Close, and other low-emphasis actions."
        />
    ),
};

const PERIOD_TRACKER_TAB_IDS = /** @type {const} */ ({
    Analysis: 'analysis',
    Food: 'food',
    Exercise: 'exercise',
    Brain: 'brain',
});

function InteractiveTabUsageMap() {
    const groups = groupUsagesByScreen(usagesForType('tab'));
    const [activeByScreen, setActiveByScreen] = useState(() => {
        /** @type {Record<string, string>} */
        const initial = {};

        for (const group of groups) {
            const selected = group.items.find((item) => item.selected) ?? group.items[0];
            if (selected) {
                initial[group.screen] = selected.label;
            }
        }

        return initial;
    });

    return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
            <header>
                <h2 className="m-0 font-montserrat text-xl font-bold text-heading">Tab</h2>
                <p className="m-0 mt-1 text-sm text-body">
                    Full in-app tab rows — click to select. Selected = primary (solid green), idle = tab. Period Tracker
                    uses the same variants with stacked icon+label.
                </p>
            </header>
            {groups.map((group) => {
                const activeLabel = activeByScreen[group.screen] ?? group.items[0]?.label;
                const isPeriodTracker = group.screen === 'Period Tracker';

                return (
                    <section
                        key={`${group.screen}-${group.path}`}
                        className="flex flex-col gap-3 border-b border-neutral-200 pb-6 last:border-b-0 last:pb-0"
                    >
                        <div>
                            <h3 className="m-0 font-montserrat text-sm font-bold text-heading">{group.screen}</h3>
                            <p className="m-0 mt-0.5 font-mono text-[11px] text-neutral-500">{group.path}</p>
                            {group.note ? <p className="m-0 mt-1 text-xs text-neutral-500">{group.note}</p> : null}
                        </div>
                        {isPeriodTracker ? (
                            <PeriodTrackerTabBar
                                activeTab={
                                    PERIOD_TRACKER_TAB_IDS[/** @type {keyof typeof PERIOD_TRACKER_TAB_IDS} */ (activeLabel)] ??
                                    'analysis'
                                }
                                onSelectTab={(tabId) => {
                                    const label = Object.entries(PERIOD_TRACKER_TAB_IDS).find(([, id]) => id === tabId)?.[0];
                                    if (!label) {
                                        return;
                                    }
                                    setActiveByScreen((current) => ({
                                        ...current,
                                        [group.screen]: label,
                                    }));
                                }}
                            />
                        ) : (
                            <div
                                className="flex gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                role="tablist"
                                aria-label={group.screen}
                            >
                                {group.items.map((item) => {
                                    const selected = item.label === activeLabel;

                                    return (
                                        <Button
                                            key={item.label}
                                            type="button"
                                            role="tab"
                                            aria-selected={selected}
                                            label={item.label}
                                            variant={selected ? 'primary' : 'tab'}
                                            size={item.size ?? 'sm'}
                                            className="shrink-0"
                                            onClick={() =>
                                                setActiveByScreen((current) => ({
                                                    ...current,
                                                    [group.screen]: item.label,
                                                }))
                                            }
                                        />
                                    );
                                })}
                            </div>
                        )}
                    </section>
                );
            })}
        </div>
    );
}

export const Tab = {
    name: 'Tab',
    render: () => <InteractiveTabUsageMap />,
};

export const OnboardingOptions = {
    name: 'Onboarding options',
    render: () => (
        <UsageMapStory
            type="onboardingOption"
            title="Onboarding options"
            description="Full-width selection rows — each option label once, with screens underneath."
            renderControl={(group) => (
                <OnboardingOptionButton
                    label={group.label}
                    detail={group.detail}
                    selected={Boolean(group.selected)}
                    align={group.locations.some((location) => location.screen.includes('Gender')) ? 'center' : 'start'}
                />
            )}
        />
    ),
};

export const TextLinkStory = {
    name: 'Text link',
    render: () => (
        <UsageMapStory
            type="textLink"
            title="Text link"
            description="Green text links — each label once, with screens underneath."
            renderControl={(group) => (
                <TextLink href="#">{group.label}</TextLink>
            )}
        />
    ),
};

export const NavAndFooter = {
    name: 'Nav and footer',
    render: () => {
        const groups = groupUsagesByButton(usagesForType('nav'));

        return (
            <UsageMapByButton
                title="Nav and footer"
                description="Admin sidebar rows and customer app bottom nav (not the Button atom). Period Tracker section tabs live under Usage Map → Tab."
                groups={groups}
                renderControl={(group) => {
                    if (group.label === 'Meal Library') {
                        return (
                            <div className="w-full max-w-xs rounded-[12px] border border-neutral-200 bg-white p-2">
                                <NavButton label="Dashboard" isActive={false} />
                                <NavButton label="Meal Library" isActive />
                                <NavButton label="Meal Tiers Library" isActive={false} />
                            </div>
                        );
                    }

                    return (
                        <div className="relative h-[4.5rem] w-full max-w-[28rem] overflow-hidden rounded-[12px] border border-neutral-200 bg-surface-soft">
                            <CustomerAppBottomNav activeTab="tools" navigationDisabled />
                        </div>
                    );
                }}
            />
        );
    },
};

export const IconButtons = {
    name: 'Icon buttons',
    render: () => (
        <UsageMapStory
            type="icon"
            title="Icon buttons"
            description="RoundIconButton — each control once, with screens underneath."
            renderControl={(group) => {
                const icon =
                    group.label === 'Grid view' ? (
                        <IconLayoutGrid />
                    ) : group.label === 'List view' ? (
                        <IconLayoutList />
                    ) : group.label === 'Delete meal' ? (
                        <IconDelete />
                    ) : (
                        <IconEdit />
                    );

                return (
                    <RoundIconButton
                        ariaLabel={group.label}
                        icon={icon}
                        intent={group.label === 'Delete meal' ? 'danger' : 'default'}
                    />
                );
            }}
        />
    ),
};
