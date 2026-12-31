import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ load: vi.fn(), refreshAll: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock('../infrastructure/useApi.ts', () => ({ useApi: () => api }));

import { tierForm, tierPayload } from '../domain/beatsForm.ts';
import { useLicences } from './useLicences.ts';
import type { LicenceTier } from '../domain/beatsForm.ts';

beforeEach(() => Object.values(api).forEach((fn) => fn.mockReset()));

describe('useLicences', () => {
    it('creates, updates and moves a tier', () => {
        const form = { ...tierForm(null), price: '10' };
        useLicences().save(null, form);
        useLicences().save({ id: 't1' } as LicenceTier, form);
        expect(api.post).toHaveBeenCalledWith('/api/admin/beats/tiers', tierPayload(form));
        expect(api.put).toHaveBeenCalledWith('/api/admin/beats/tiers/t1', tierPayload(form));
        useLicences().move([{ id: 'a' }, { id: 'b' }] as LicenceTier[], 'a', 1);
        expect(api.put).toHaveBeenCalledWith('/api/admin/beats/tiers/order', { ids: ['b', 'a'] });
    });
});
