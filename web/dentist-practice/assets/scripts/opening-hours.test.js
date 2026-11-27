import { describe, expect, it } from 'vitest';
import { getWeekdayIndex, getWeekdayKey } from './opening-hours.js';

/**
 * Creates a local date from a European date string such as '26.11.2026'.
 * Keeps the tests readable and avoids JavaScript's zero-based months.
 */
function dateFrom(european) {
    const [day, month, year] = european.split('.').map(Number);
    return new Date(year, month - 1, day);
}

describe('getWeekdayIndex', () => {
    it('starts the week on Monday', () => {
        expect(getWeekdayIndex(dateFrom('23.11.2026'))).toBe(0);
    });

    it('ends the week on Sunday', () => {
        expect(getWeekdayIndex(dateFrom('29.11.2026'))).toBe(6);
    });
});

describe('getWeekdayKey', () => {
    it('returns the key for a weekday', () => {
        expect(getWeekdayKey(dateFrom('26.11.2026'))).toBe('thu');
    });

    it('returns sun for a Sunday', () => {
        expect(getWeekdayKey(dateFrom('29.11.2026'))).toBe('sun');
    });
});
