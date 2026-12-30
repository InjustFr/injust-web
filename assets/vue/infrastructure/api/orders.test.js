import { describe, expect, it } from 'vitest';
import { exportUrl, ordersUrl } from './orders.js';

describe('ordersUrl', () => {
    it('adds only the chosen filters', () => {
        expect(ordersUrl({ status: '', year: 2026 })).toBe('/api/admin/orders?year=2026');
        expect(ordersUrl({ status: 'paid', year: 2026 })).toBe('/api/admin/orders?status=paid&year=2026');
        expect(ordersUrl({ status: '', year: null })).toBe('/api/admin/orders');
    });
});

describe('exportUrl', () => {
    it('targets the revenue book of the year', () => {
        expect(exportUrl(2026)).toBe('/api/admin/orders/export?year=2026');
    });
});
