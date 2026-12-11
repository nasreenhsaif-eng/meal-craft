import { describe, expect, it } from 'vitest';

import { ribbonCopyCount } from './StackedDeckCarousel.jsx';

describe('ribbonCopyCount', () => {
    it('never clones 1–3 option decks so 2 breakfasts stay 2 cards on every viewport', () => {
        expect(ribbonCopyCount(1)).toBe(1);
        expect(ribbonCopyCount(2)).toBe(1);
        expect(ribbonCopyCount(3)).toBe(1);
    });

    it('still loops longer decks with off-screen copies', () => {
        expect(ribbonCopyCount(4)).toBe(3);
        expect(ribbonCopyCount(6)).toBe(3);
    });
});
