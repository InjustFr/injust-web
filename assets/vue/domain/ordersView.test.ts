import { describe, expect, it } from 'vitest';
import { REASON_MAX, STATUSES, canRefund, hasConflict, displayStatus, proRataCents, refundPayload, remainingCents, thresholdProgress, totalsTable, yearOptions, type CountryTotal, type Order } from './ordersView.ts';
import { cents } from './cents.ts';

describe('yearOptions', () => {
    it('lists the current year first then the previous ones', () => {
        expect(yearOptions(2026, 3)).toEqual([2026, 2025, 2024]);
    });
});
describe('STATUSES', () => {
    it('matches the order lifecycle', () => {
        expect(STATUSES).toEqual(['pending', 'paid', 'expired', 'withdrawn', 'refunded']);
    });
});

describe('totalsTable', () => {
    const rows = [
        { country: 'DE', productType: 'lesson', amountCents: cents(1000), count: 2 },
        { country: 'DE', productType: 'production', amountCents: cents(500), count: 1 },
        { country: 'FR', productType: 'lesson', amountCents: cents(300), count: 1 },
    ] as CountryTotal[];

    it('gathers the types of each country and sums them', () => {
        expect(totalsTable(rows)).toEqual({
            types: ['lesson', 'production'],
            rows: [
                { country: 'DE', cells: { lesson: 1000, production: 500 }, total: 1500 },
                { country: 'FR', cells: { lesson: 300 }, total: 300 },
            ],
            totals: { lesson: 1300, production: 500 },
            total: 1800,
        });
    });

    it('is empty without sales', () => {
        expect(totalsTable([])).toEqual({ types: [], rows: [], totals: {}, total: 0 });
    });
});

describe('thresholdProgress', () => {
    it('is a share of the threshold, capped at 100', () => {
        expect(thresholdProgress(cents(5000), cents(10000))).toEqual({ percent: 50, state: 'ok' });
        expect(thresholdProgress(cents(25000), cents(10000)).percent).toBe(100);
    });

    it('warns from 80 percent and flags a crossed threshold', () => {
        expect(thresholdProgress(cents(7999), cents(10000)).state).toBe('ok');
        expect(thresholdProgress(cents(8000), cents(10000)).state).toBe('warning');
        expect(thresholdProgress(cents(9999), cents(10000)).state).toBe('warning');
        expect(thresholdProgress(cents(10000), cents(10000)).state).toBe('crossed');
    });
});

describe('remainingCents', () => {
    it('is what was not refunded yet', () => {
        expect(remainingCents({ amountCents: cents(4500), refundedCents: cents(1500) })).toBe(3000);
        expect(remainingCents({ amountCents: cents(4500), refundedCents: cents(0) })).toBe(4500);
    });
});

describe('canRefund', () => {
    it('needs a paid or withdrawn order with something left', () => {
        expect(canRefund({ status: 'paid', amountCents: cents(100), refundedCents: cents(0) })).toBe(true);
        expect(canRefund({ status: 'withdrawn', amountCents: cents(100), refundedCents: cents(99) })).toBe(true);
        expect(canRefund({ status: 'withdrawn', amountCents: cents(100), refundedCents: cents(100) })).toBe(false);
        expect(canRefund({ status: 'refunded', amountCents: cents(100), refundedCents: cents(100) })).toBe(false);
        expect(canRefund({ status: 'pending', amountCents: cents(100), refundedCents: cents(0) })).toBe(false);
        expect(canRefund({ status: 'expired', amountCents: cents(100), refundedCents: cents(0) })).toBe(false);
    });
});

describe('displayStatus', () => {
    it('flags a partial refund on a paid or withdrawn order', () => {
        expect(displayStatus({ status: 'paid', refundedCents: cents(1) })).toBe('partiallyRefunded');
        expect(displayStatus({ status: 'withdrawn', refundedCents: cents(1) })).toBe('partiallyRefunded');
        expect(displayStatus({ status: 'paid', refundedCents: cents(0) })).toBe('paid');
        expect(displayStatus({ status: 'refunded', refundedCents: cents(100) })).toBe('refunded');
        expect(displayStatus({ status: 'withdrawn', refundedCents: cents(0) })).toBe('withdrawn');
        expect(displayStatus({ status: 'pending' } as Order)).toBe('pending');
    });
});

describe('proRataCents', () => {
    it('refunds the sessions not given yet, rounded to the cent', () => {
        expect(proRataCents({ amountCents: cents(4500), remainingCents: cents(4500), mode: 'sessions', done: 1, total: 3 })).toBe(3000);
        expect(proRataCents({ amountCents: cents(1000), remainingCents: cents(1000), mode: 'sessions', done: 1, total: 3 })).toBe(667);
        expect(proRataCents({ amountCents: cents(1000), remainingCents: cents(1000), mode: 'sessions', done: 2, total: 3 })).toBe(333);
    });

    it('refunds a percentage of the price', () => {
        expect(proRataCents({ amountCents: cents(4500), remainingCents: cents(4500), mode: 'percent', percent: 50 })).toBe(2250);
        expect(proRataCents({ amountCents: cents(999), remainingCents: cents(999), mode: 'percent', percent: 33 })).toBe(330);
    });

    it('never exceeds what remains and ignores impossible input', () => {
        expect(proRataCents({ amountCents: cents(4500), remainingCents: cents(1000), mode: 'percent', percent: 100 })).toBe(1000);
        expect(proRataCents({ amountCents: cents(4500), remainingCents: cents(4500), mode: 'sessions', done: 5, total: 3 })).toBe(0);
        expect(proRataCents({ amountCents: cents(4500), remainingCents: cents(4500), mode: 'sessions', done: 0, total: 0 })).toBe(0);
        expect(proRataCents({ amountCents: cents(4500), remainingCents: cents(4500), mode: 'sessions', done: -1, total: 3 })).toBe(0);
        expect(proRataCents({ amountCents: cents(4500), remainingCents: cents(4500), mode: 'percent', percent: 150 })).toBe(0);
        expect(proRataCents({ amountCents: cents(4500), remainingCents: cents(4500), mode: 'percent', percent: 'x' as string as never })).toBe(0);
        expect(proRataCents({ amountCents: cents(4500), remainingCents: cents(4500), mode: 'none' })).toBe(0);
    });
});

describe('refundPayload', () => {
    it('caps the reason like the server does', () => {
        expect(REASON_MAX).toBe(500);
    });

    it('converts euros to cents and trims the reason', () => {
        expect(refundPayload('15,50', ' Pro rata ', cents(3000))).toEqual({ amountCents: 1550, reason: 'Pro rata' });
        expect(refundPayload('30', '', cents(3000))).toEqual({ amountCents: 3000, reason: '' });
    });

    it('refuses zero, junk and more than what remains', () => {
        expect(refundPayload('0', '', cents(3000))).toBeNull();
        expect(refundPayload('abc', '', cents(3000))).toBeNull();
        expect(refundPayload('30.01', '', cents(3000))).toBeNull();
        expect(refundPayload('', '', cents(3000))).toBeNull();
    });
});

describe('beat orders', () => {
    it('flags an exclusive conflict', () => {
        expect(hasConflict({ exclusiveConflictAt: '2026-11-10T10:00:00+01:00' })).toBe(true);
        expect(hasConflict({ exclusiveConflictAt: null })).toBe(false);
        expect(hasConflict({})).toBe(false);
    });
});
