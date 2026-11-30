import { IconOvulation } from '../../Atoms/SvgIcons.jsx';
import {
    CYCLE_SYNC_PHASE_COLORS,
    CYCLE_SYNC_PHASE_GUIDANCE,
    LOGGED_BLEED_COLOR,
} from './cycleSyncPhaseUtils.js';

/**
 * @param {{
 *   swatchClassName?: string;
 *   label: string;
 *   subtitle?: string;
 *   style?: Record<string, string>;
 *   swatch?: import('react').ReactNode;
 * }} props
 */
function LegendItem({ swatchClassName = '', label, subtitle, style, swatch }) {
    return (
        <div className="flex min-w-0 items-start gap-1.5">
            {swatch ?? (
                <span
                    className={`mt-1 inline-block h-2 w-5 shrink-0 rounded-full ${swatchClassName}`.trim()}
                    style={style}
                    aria-hidden="true"
                />
            )}
            <span className="min-w-0 leading-tight">
                <span className="block font-montserrat text-[11px] font-semibold text-body">{label}</span>
                {subtitle ? (
                    <span className="block font-montserrat text-[10px] font-medium text-body/70">{subtitle}</span>
                ) : null}
            </span>
        </div>
    );
}

/**
 * @param {import('./cycleSyncPhaseUtils.js').CycleSyncPhaseId} phaseId
 * @param {string} [labelOverride]
 */
function phaseLegendItem(phaseId, labelOverride) {
    const guidance = CYCLE_SYNC_PHASE_GUIDANCE[phaseId];

    return (
        <LegendItem
            key={phaseId}
            label={labelOverride ?? guidance.phaseName}
            subtitle={guidance.subLabel}
            style={{ backgroundColor: CYCLE_SYNC_PHASE_COLORS[phaseId] }}
        />
    );
}

/**
 * Legend for Cycle Sync period-tracking calendar colors (phase names only).
 */
export default function CycleCalendarLegend({ className = '' }) {
    return (
        <div
            className={`grid grid-cols-2 gap-x-3 gap-y-2 rounded-[12px] border border-border-light bg-surface-soft px-3 py-2.5 ${className}`.trim()}
            aria-label="Calendar legend"
        >
            <LegendItem label="Logged Period" style={{ backgroundColor: LOGGED_BLEED_COLOR }} />
            <LegendItem
                label="Predicted Period"
                subtitle="Next 12 months"
                style={{ backgroundColor: `${LOGGED_BLEED_COLOR}66` }}
            />
            {phaseLegendItem('power_phase_1')}
            {phaseLegendItem('manifestation')}
            {phaseLegendItem('power_phase_2')}
            {phaseLegendItem('nurture_phase', 'Nurture')}
            <LegendItem
                label="Ovulation"
                swatch={
                    <span className="mt-1 inline-flex h-2 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                        <IconOvulation />
                    </span>
                }
            />
        </div>
    );
}
