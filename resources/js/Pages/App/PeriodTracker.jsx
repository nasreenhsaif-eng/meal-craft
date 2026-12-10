import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, usePage } from '@inertiajs/react';
import Button from '../../Components/Atoms/Button/Button.jsx';
import CustomerAppBottomNav from '../../Components/Molecules/Customer/CustomerAppBottomNav.jsx';
import PeriodTrackerTabBar from '../../Components/Molecules/Customer/PeriodTrackerTabBar.jsx';
import { resolveCustomerPhoneFrameHost } from '../../Components/Molecules/Customer/resolveCustomerPhoneFrameHost.js';
import PeriodRangeCalendar from '../../Components/Molecules/Onboarding/PeriodRangeCalendar.jsx';
import { resolveCycleLengthDays } from '../../Components/Molecules/Onboarding/cyclePredictionUtils.js';
import { toggleLoggedBleedDay } from '../../Components/Molecules/Onboarding/cycleSyncPhaseUtils.js';
import CustomerInertiaShell from '../../Layouts/CustomerInertiaShell.jsx';
import { resolveInertiaLayoutChild } from '../../lib/resolveInertiaLayoutChild.js';

/** @typedef {'analysis' | 'food' | 'exercise' | 'brain'} PeriodTrackerTabId */

/** Classic cycle-phase line for the current-phase card. */
const CURRENT_PHASE_STATUS_NAMES = {
    power_phase_1: 'Menstrual Phase',
    manifestation: 'Ovulatory Phase',
    power_phase_2: 'Early Luteal Phase',
    nurture_phase: 'Luteal Phase',
};

/**
 * @param {{ id?: string; biologicalPhase?: string } | null} phase
 */
function currentPhaseStatusLine(phase) {
    const name =
        (phase?.id ? CURRENT_PHASE_STATUS_NAMES[phase.id] : null) ??
        phase?.biologicalPhase ??
        'your cycle phase';

    return `You're in the ${name}`;
}

/**
 * @param {object} props
 * @param {PeriodTrackerTabId} [props.initialTab] Storybook / deep-link starting tab.
 * @param {boolean} [props.initialEditing] Storybook: open Edit Cycle on mount.
 */
export function PeriodTrackerInner({
    customerName = '',
    tracker = null,
    updateCycleUrl = '/app/tools/period-tracker',
    craftedForYouUrl = '/consultation/crafted-for-you',
    toolsUrl = '/app/tools',
    homeUrl = '/app',
    profileUrl = '/app/profile',
    shopUrl = '/app/shop',
    mealPlanSummaryUrl = '/app/meal-plan',
    cartUrl = '/app/cart',
    initialTab = 'analysis',
    initialEditing = false,
}) {
    const page = usePage();
    const flashNotice = page.props?.flash?.mealPlanChangeNotice ?? tracker?.mealPlanChangeNotice ?? null;

    /** @type {[PeriodTrackerTabId, import('react').Dispatch<import('react').SetStateAction<PeriodTrackerTabId>>]} */
    const [activeTab, setActiveTab] = useState(
        /** @type {PeriodTrackerTabId} */ (
            initialTab === 'food' || initialTab === 'exercise' || initialTab === 'brain'
                ? initialTab
                : 'analysis'
        ),
    );
    const [editing, setEditing] = useState(Boolean(initialEditing));
    const [saving, setSaving] = useState(false);
    const [loggedPeriods, setLoggedPeriods] = useState(() => tracker?.loggedPeriods ?? []);
    const [editCycleHost, setEditCycleHost] = useState(/** @type {HTMLElement | null} */ (null));

    useLayoutEffect(() => {
        setEditCycleHost(resolveCustomerPhoneFrameHost());
    }, []);

    useEffect(() => {
        setLoggedPeriods(tracker?.loggedPeriods ?? []);
    }, [tracker?.loggedPeriods]);

    useEffect(() => {
        if (!editing) {
            return undefined;
        }

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setEditing(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => {
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [editing]);

    const cycleLength = useMemo(() => resolveCycleLengthDays(loggedPeriods), [loggedPeriods]);

    const handleToggleBleedDay = useCallback((iso) => {
        setLoggedPeriods((current) => toggleLoggedBleedDay(current, iso));
    }, []);

    const current = tracker?.currentPhase ?? null;
    const phases = tracker?.phaseCatalog ?? [];
    const otherPhases = useMemo(() => phases.filter((phase) => !phase.isCurrent), [phases]);
    const isCycleSync = Boolean(tracker?.isCycleSync);
    const cycleEditorLabel = isCycleSync ? 'Edit Cycle' : 'Track your period';

    const handleSaveCycle = () => {
        setSaving(true);
        router.put(
            updateCycleUrl,
            {
                logged_periods: loggedPeriods,
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setSaving(false);
                    setEditing(false);
                },
            },
        );
    };

    const handleGenerateMealPlan = () => {
        const payload = tracker?.mealPlanGenerationPayload;
        if (!payload || !tracker?.isCycleSync) {
            return;
        }

        try {
            window.sessionStorage.setItem('mealCraft.cycleSyncMealPlanPayload', JSON.stringify(payload));
        } catch {
            // Ignore storage failures.
        }

        router.visit(craftedForYouUrl, {
            data: {
                craft_key: payload.craft_key,
                protocol_mode: payload.protocol_mode,
                phase_key: payload.phase_key,
            },
        });
    };

    const analysisPanel = (
        <div className="flex flex-col gap-4">
            {flashNotice ? (
                <div
                    className="rounded-[12px] border border-amber-200 bg-amber-50 px-4 py-3 font-body text-sm text-amber-950"
                    role="status"
                >
                    {flashNotice}
                </div>
            ) : null}

            {current ? (
                <section
                    className="rounded-[16px] border border-border-light bg-white p-4 shadow-sm"
                    style={{ borderColor: `${current.color}55` }}
                >
                    <div className="flex items-start gap-3">
                        <span
                            className="mt-1 h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: current.color }}
                            aria-hidden
                        />
                        <div className="min-w-0 flex-1">
                            <p className="font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-body">
                                {tracker?.cycleDay != null
                                    ? `Day ${tracker.cycleDay} of ${tracker.cycleLength}`
                                    : 'Log a bleed day to start tracking'}
                            </p>
                            <h2 className="mt-1 font-montserrat text-xl font-semibold text-heading">
                                {currentPhaseStatusLine(current)}
                            </h2>
                            <p className="mt-0.5 font-body text-sm text-body">
                                {current.phaseName}
                                {current.biologicalPhase ? ` · ${current.biologicalPhase}` : ''}
                            </p>
                            {current.startDay != null && current.endDay != null ? (
                                <p className="mt-1 font-body text-xs text-body/80">
                                    Days {current.startDay}–{current.endDay}
                                </p>
                            ) : null}
                            <p className="mt-3 font-body text-sm leading-relaxed text-body">
                                {current.analysisSummary}
                            </p>
                        </div>
                    </div>
                </section>
            ) : (
                <p className="rounded-[12px] border border-dashed border-border-light bg-white px-4 py-6 text-center font-body text-sm text-body">
                    Log your period days to see your current phase.
                </p>
            )}

            <Button
                type="button"
                label={cycleEditorLabel}
                variant="secondary"
                className="w-full uppercase tracking-[0.08em]"
                onClick={() => setEditing(true)}
            />

            <section className="flex flex-col gap-2.5">
                <h3 className="font-montserrat text-sm font-bold uppercase tracking-[0.1em] text-heading">
                    All phases
                </h3>
                {(current ? otherPhases : phases).map((phase) => (
                    <div
                        key={phase.id}
                        className="rounded-[12px] border border-border-light bg-white px-3 py-3"
                    >
                        <div className="flex items-center gap-2">
                            <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: phase.color }}
                                aria-hidden
                            />
                            <p className="font-montserrat text-sm font-semibold text-heading">
                                {phase.phaseName}
                                <span className="font-body font-normal text-body">
                                    {' '}
                                    · {phase.subLabel}
                                </span>
                            </p>
                        </div>
                        {phase.startDay != null && phase.endDay != null ? (
                            <p className="mt-1 font-body text-xs text-body/80">
                                Days {phase.startDay}–{phase.endDay}
                            </p>
                        ) : null}
                        <p className="mt-1.5 font-body text-sm leading-relaxed text-body">
                            {phase.analysisSummary}
                        </p>
                    </div>
                ))}
            </section>
        </div>
    );

    const foodPanel = current ? (
        <div className="flex flex-col gap-4">
            <section className="rounded-[16px] border border-border-light bg-white p-4">
                <p className="font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-body">
                    Food approach
                </p>
                <h2 className="mt-1 font-montserrat text-xl font-semibold text-heading">
                    {current.foodApproach}
                </h2>
                <p className="mt-2 font-body text-sm text-body">
                    Fasting: <span className="font-semibold">{current.fastingWindow}</span>
                </p>
                <p className="mt-3 font-body text-sm leading-relaxed text-body">{current.whyDescription}</p>
            </section>
            {tracker?.isCycleSync ? (
                <Button
                    type="button"
                    label={current.mealPlanCtaLabel}
                    className="w-full uppercase tracking-[0.08em]"
                    onClick={handleGenerateMealPlan}
                />
            ) : (
                <p className="font-body text-sm text-body">
                    Meal-plan regeneration is available when your diet protocol is Cycle Sync.
                </p>
            )}
        </div>
    ) : (
        <p className="font-body text-sm text-body">Log a cycle to see food guidance.</p>
    );

    const exercisePanel = (
        <div className="flex flex-col gap-3">
            {(current ? [current, ...otherPhases] : phases).map((phase) => (
                <section key={phase.id} className="rounded-[12px] border border-border-light bg-white p-4">
                    <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: phase.color }} />
                        <h3 className="font-montserrat text-sm font-semibold text-heading">
                            {phase.phaseName} · {phase.subLabel}
                        </h3>
                    </div>
                    <p className="mt-2 font-body text-sm leading-relaxed text-body">
                        <span className="font-semibold">Focus: </span>
                        {phase.exerciseFocus}
                    </p>
                    <p className="mt-1.5 font-body text-sm leading-relaxed text-body">
                        <span className="font-semibold">Why: </span>
                        {phase.exerciseWhy}
                    </p>
                </section>
            ))}
        </div>
    );

    const brainPanel = (
        <div className="flex flex-col gap-3">
            {(current ? [current, ...otherPhases] : phases).map((phase) => (
                <section key={phase.id} className="rounded-[12px] border border-border-light bg-white p-4">
                    <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: phase.color }} />
                        <h3 className="font-montserrat text-sm font-semibold text-heading">
                            {phase.phaseName} · {phase.subLabel}
                        </h3>
                    </div>
                    <p className="mt-2 font-body text-sm leading-relaxed text-body">
                        <span className="font-semibold">Brain & focus: </span>
                        {phase.brainFocus}
                    </p>
                    <p className="mt-1.5 font-body text-sm leading-relaxed text-body">
                        <span className="font-semibold">What to do: </span>
                        {phase.brainWhatToDo}
                    </p>
                </section>
            ))}
        </div>
    );

    const tabBody =
        activeTab === 'food'
            ? foodPanel
            : activeTab === 'exercise'
              ? exercisePanel
              : activeTab === 'brain'
                ? brainPanel
                : analysisPanel;

    const nestedInPhoneFrame = editCycleHost != null && editCycleHost !== document.body;
    const editCycleModal =
        editing && editCycleHost
            ? createPortal(
                  <div
                      className={
                          nestedInPhoneFrame
                              ? 'absolute inset-0 z-[120] flex items-center justify-center overflow-hidden overscroll-none p-3'
                              : 'fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4'
                      }
                  >
                      <button
                          type="button"
                          className="absolute inset-0 bg-black/40"
                          onClick={() => setEditing(false)}
                          aria-label={`Dismiss ${cycleEditorLabel.toLowerCase()}`}
                      />
                      <div
                          role="dialog"
                          aria-modal="true"
                          aria-labelledby="edit-cycle-title"
                          className="relative z-10 flex max-h-full w-full max-w-[min(100%,28rem)] shrink-0 flex-col overflow-hidden rounded-[16px] border border-border-light bg-white shadow-xl"
                      >
                          <div className="overflow-y-auto overscroll-contain p-4">
                              <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                      <h2
                                          id="edit-cycle-title"
                                          className="font-montserrat text-lg font-semibold text-heading"
                                      >
                                          {cycleEditorLabel}
                                      </h2>
                                      <p className="mt-1 font-body text-sm text-body">
                                          Tap bleed days on the calendar. Cycle length updates automatically.
                                      </p>
                                  </div>
                                  <Button
                                      type="button"
                                      label="Cancel"
                                      variant="ghost"
                                      size="sm"
                                      className="shrink-0 uppercase tracking-[0.08em]"
                                      onClick={() => setEditing(false)}
                                  />
                              </div>

                              <div className="mt-4">
                                  <PeriodRangeCalendar
                                      loggedPeriods={loggedPeriods}
                                      onToggleBleedDay={handleToggleBleedDay}
                                      cycleLength={cycleLength}
                                  />
                              </div>

                              <div className="mt-5">
                                  <Button
                                      type="button"
                                      label={saving ? 'Saving…' : 'Save changes'}
                                      disabled={saving || loggedPeriods.length === 0}
                                      className="w-full uppercase tracking-[0.08em]"
                                      onClick={handleSaveCycle}
                                  />
                              </div>
                          </div>
                      </div>
                  </div>,
                  editCycleHost,
              )
            : null;

    return (
        <CustomerInertiaShell
            customerName={customerName}
            cartUrl={cartUrl}
            onBack={() => router.visit(toolsUrl)}
            backAriaLabel="Back to My Tools"
            footerNav={
                <CustomerAppBottomNav
                    activeTab="tools"
                    homeUrl={homeUrl}
                    profileUrl={profileUrl}
                    shopUrl={shopUrl}
                    toolsUrl={toolsUrl}
                    favouritesUrl={page.props?.favouritesUrl ?? '/app/favourites'}
                />
            }
        >
            <div className="flex w-full min-w-0 flex-col gap-4">
                <PeriodTrackerTabBar
                    activeTab={activeTab}
                    onSelectTab={(tabId) => setActiveTab(/** @type {PeriodTrackerTabId} */ (tabId))}
                />

                <div className="pb-4">{tabBody}</div>
            </div>

            {editCycleModal}
        </CustomerInertiaShell>
    );
}

/**
 * @param {object} props
 */
export default function PeriodTracker(props) {
    return <PeriodTrackerInner {...props} />;
}

PeriodTracker.layout = (pageOrProps) => resolveInertiaLayoutChild(pageOrProps);
