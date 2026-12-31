import { describe, expect, it } from 'vitest';
import { calendarDay, money, parisDate, parisTime } from './format.ts';
import { cents } from '../../domain/cents.ts';

describe('dates', () => {
    it('dates and times the receipt in Paris, winter and summer', () => {
        expect([parisDate('2026-11-12T09:30:00+00:00', 'en'), parisTime('2026-11-12T09:30:00+00:00', 'en')]).toEqual(['November 12, 2026', '10:30']);
        expect([parisDate('2026-07-01T22:30:00+00:00', 'fr'), parisTime('2026-07-01T22:30:00+00:00', 'fr')]).toEqual(['2 juillet 2026', '00:30']);
    });

    it('shows the last day of the period as a calendar day', () => {
        expect(calendarDay('2026-11-24', 'en')).toBe('November 24, 2026');
        expect(calendarDay('2026-03-29', 'fr')).toBe('29 mars 2026');
    });

    it('formats the amount in euros', () => {
        expect(money(cents(4500), 'en')).toBe('€45.00');
        expect(money(cents(12050), 'fr')).toBe('120,50 €');
    });
});
