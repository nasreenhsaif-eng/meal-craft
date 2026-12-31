import { describe, expect, it } from 'vitest';
import { rdiPercentColorClass } from './DayNutritionalSummaryPanel.jsx';

describe('rdiPercentColorClass', () => {
    it('colors Sugar and Sodium green at or below 100% and red above 100%', () => {
        expect(rdiPercentColorClass('Sugar (g)', 100)).toBe('text-[#5A6B44]');
        expect(rdiPercentColorClass('Sugar (g)', 100.4)).toBe('text-[#5A6B44]');
        expect(rdiPercentColorClass('Sugar (g)', 168.4)).toBe('text-[#C44F5D]');
        expect(rdiPercentColorClass('Sodium (mg)', 81)).toBe('text-[#5A6B44]');
        expect(rdiPercentColorClass('Sodium (mg)', 102)).toBe('text-[#C44F5D]');
    });

    it('uses the rounded display percent for the 20% and 95% thresholds', () => {
        expect(rdiPercentColorClass('Vitamin K2 (mcg)', 19.666)).toBe('text-[#C44F5D]');
        expect(rdiPercentColorClass('Iron (mg)', 94.6)).toBe('text-[#5A6B44]');
        expect(rdiPercentColorClass('Fiber (g)', 92.4)).toBe('text-[#C44F5D]');
        expect(rdiPercentColorClass('Vitamin C (mg)', 19.4)).toBe('text-[#C44F5D]');
        expect(rdiPercentColorClass('Vitamin C (mg)', null)).toBe('text-[#1F2937]');
    });
});
