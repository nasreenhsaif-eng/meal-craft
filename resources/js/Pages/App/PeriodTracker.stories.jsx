import { PeriodTrackerInner } from './PeriodTracker.jsx';
import {
    CYCLE_SYNC_PHASE_COLORS,
    phaseGuidanceFor,
    phaseRangesForCycleLength,
} from '../../Components/Molecules/Onboarding/cycleSyncPhaseUtils.js';
import { withOnboardingMobileFrame } from '../Onboarding/onboardingStoryDecorators.jsx';

/** @type {const} */
const PHASE_IDS = ['power_phase_1', 'manifestation', 'power_phase_2', 'nurture_phase'];

const EXERCISE_BY_PHASE = {
    power_phase_1: {
        exerciseFocus:
            'Progressive strength training, hypertrophy/lifting, and moderate-to-high intensity cardio or runs. Ease in during early bleed days, then build as estrogen rises.',
        exerciseWhy: 'Rising estrogen supports muscle recovery, higher pain tolerance, and strength gains.',
    },
    manifestation: {
        exerciseFocus:
            'Peak output — heavy lifts, PR attempts, sprints, HIIT, or upbeat group workouts, with solid warm-ups and joint stability.',
        exerciseWhy:
            'Peak estrogen and testosterone boost neuromuscular drive (watch ligament laxity around ovulation — prioritize form).',
    },
    power_phase_2: {
        exerciseFocus: 'Moderate strength, steady-state Zone 2 runs, Pilates, and controlled tempo work.',
        exerciseWhy:
            'Estrogen dips while progesterone rises; steady effort maintains fitness without overtaxing recovery.',
    },
    nurture_phase: {
        exerciseFocus:
            'Low-impact movement — walking, restorative yoga, gentle Pilates, mobility, and lighter deload strength.',
        exerciseWhy:
            'Higher progesterone raises core temperature and resting heart rate; lowering high-intensity cortisol spikes supports sleep and balance before menstruation.',
    },
};

const BRAIN_BY_PHASE = {
    power_phase_1: {
        brainFocus:
            'Fresh mental clarity, curiosity, problem-solving, and strategic planning as estrogen rises.',
        brainWhatToDo:
            'Start new projects, tackle analytical or complex planning work, brainstorm ideas, and set goals for the month.',
    },
    manifestation: {
        brainFocus: 'Peak verbal fluency, social confidence, collaboration, and outward energy.',
        brainWhatToDo:
            'Schedule presentations, negotiations, interviews, networking, creative collaboration, and important conversations.',
    },
    power_phase_2: {
        brainFocus:
            'Detail-oriented focus, structured execution, and task completion as calming progesterone enters.',
        brainWhatToDo:
            'Deep work, organizing systems, editing, finishing ongoing deliverables, and tying up loose ends.',
    },
    nurture_phase: {
        brainFocus:
            'Reflective, inward-facing intuition with lower tolerance for overstimulation or heavy multitasking.',
        brainWhatToDo:
            'Prioritize rest, protect calendar boundaries, batch administrative tasks, journal/review progress, and avoid overloading late-night schedules.',
    },
};

const ANALYSIS_BY_PHASE = {
    power_phase_1:
        'Estrogen is rising after bleed. Energy, recovery, and motivation typically climb — a strong window for building habits and strength.',
    manifestation:
        'Estrogen (and a small testosterone bump) peak around ovulation. Outward energy, verbal fluency, and power output are often at their highest.',
    power_phase_2:
        'Estrogen dips while progesterone begins to rise. Steady, structured effort suits this early-luteal stretch better than max intensity.',
    nurture_phase:
        'Progesterone stays higher then both hormones decline before bleed. Core temperature and resting heart rate rise — prioritize recovery and lower stimulation.',
};

/**
 * @param {string} currentPhaseId
 * @param {number} [cycleLength]
 */
function buildTrackerFixture(currentPhaseId = 'power_phase_2', cycleLength = 30) {
    const ranges = phaseRangesForCycleLength(cycleLength);
    const protocolMode = 'non_fasting';

    const phaseCatalog = PHASE_IDS.map((id) => {
        const guidance = phaseGuidanceFor(id, protocolMode);
        const range = ranges[id];

        return {
            id,
            phaseName: guidance.phaseName,
            biologicalPhase: guidance.biologicalPhase,
            subLabel: guidance.subLabel,
            color: CYCLE_SYNC_PHASE_COLORS[id],
            startDay: range?.start ?? null,
            endDay: range?.end ?? null,
            analysisSummary: ANALYSIS_BY_PHASE[id],
            foodApproach: guidance.foodApproach,
            fastingWindow: guidance.fastingWindow,
            fastingType: guidance.fastingType,
            whyDescription: guidance.whyDescription,
            mealPlanCtaLabel: guidance.mealPlanCtaLabel,
            exerciseFocus: EXERCISE_BY_PHASE[id].exerciseFocus,
            exerciseWhy: EXERCISE_BY_PHASE[id].exerciseWhy,
            brainFocus: BRAIN_BY_PHASE[id].brainFocus,
            brainWhatToDo: BRAIN_BY_PHASE[id].brainWhatToDo,
            isCurrent: id === currentPhaseId,
        };
    });

    const currentPhase = phaseCatalog.find((phase) => phase.isCurrent) ?? phaseCatalog[0];

    return {
        cycleDay: 25,
        cycleLength,
        cycleStart: '2026-04-01',
        currentSyncPhase: currentPhaseId,
        protocolMode,
        dietProtocol: 'cycle_sync',
        isCycleSync: true,
        loggedPeriods: [
            { start: '2026-03-01', end: '2026-03-04' },
            { start: '2026-04-01', end: '2026-04-04' },
        ],
        phaseCatalog,
        currentPhase,
        mealPlanGenerationPayload: null,
        mealPlanEffectiveFrom: null,
        mealPlanChangeNotice: null,
    };
}

const TRACKER = buildTrackerFixture('power_phase_2', 30);

export default {
    title: 'Design System/06. Pages/App/PeriodTracker',
    component: PeriodTrackerInner,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component:
                    'Period Tracker under Tools — Analysis / Food / Exercise / Brain tabs plus Edit Cycle calendar modal.',
            },
        },
    },
    decorators: withOnboardingMobileFrame,
};

export const ExerciseTab = {
    name: 'Exercise tab',
    render: () => (
        <PeriodTrackerInner
            customerName="Nasreen"
            tracker={TRACKER}
            initialTab="exercise"
        />
    ),
};

export const EditCycle = {
    name: 'Edit Cycle',
    render: () => (
        <PeriodTrackerInner
            customerName="Nasreen"
            tracker={TRACKER}
            initialTab="analysis"
            initialEditing
        />
    ),
};

export const TrackYourPeriod = {
    name: 'Track your period (non–Cycle Sync)',
    render: () => (
        <PeriodTrackerInner
            customerName="Nasreen"
            tracker={{
                ...TRACKER,
                dietProtocol: 'balanced',
                isCycleSync: false,
                cycleDay: null,
                cycleStart: null,
                currentSyncPhase: null,
                currentPhase: null,
                loggedPeriods: [],
                phaseCatalog: TRACKER.phaseCatalog.map((phase) => ({
                    ...phase,
                    isCurrent: false,
                })),
                mealPlanGenerationPayload: null,
                mealPlanEffectiveFrom: null,
                mealPlanChangeNotice: null,
            }}
            initialTab="analysis"
        />
    ),
};
