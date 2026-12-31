import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ load: vi.fn(), refreshAll: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock('../infrastructure/useApi.ts', () => ({ useApi: () => api }));

import { useBeats } from './useBeats.ts';
import type { Beat, BeatForm } from '../domain/beatsForm.ts';

const beat: Beat = { title: 'Night Ride', slug: 'night-ride', bpm: 140, key: 'a-minor', tags: ['trap'], visible: false, preview: null, files: { mp3: null, wav: null, stems: null }, cover: null, keyLabel: '', soldExclusivelyAt: null, listed: false, id: 'b1', position: 0 };

beforeEach(() => Object.values(api).forEach((fn) => fn.mockReset()));

describe('useBeats', () => {
    it('shows a beat with its other fields unchanged', () => {
        useBeats().show(beat, true);
        expect(api.put).toHaveBeenCalledWith('/api/admin/beats/b1', { title: 'Night Ride', slug: 'night-ride', bpm: 140, key: 'a-minor', tags: ['trap'], visible: true });
    });

    it('creates or updates from the form', () => {
        const form = { title: ' x ', slug: '', bpm: '90', key: 'c-major', tags: '', visible: false } as BeatForm;
        const body = { title: 'x', slug: null, bpm: 90, key: 'c-major', tags: [], visible: false };
        useBeats().save(null, form);
        useBeats().save(beat, form);
        expect(api.post).toHaveBeenCalledWith('/api/admin/beats', body);
        expect(api.put).toHaveBeenCalledWith('/api/admin/beats/b1', body);
    });

    it('moves a beat and saves the page texts', () => {
        useBeats().move([{ id: 'a' }, { id: 'b' }] as Beat[], 'b', -1);
        expect(api.put).toHaveBeenCalledWith('/api/admin/beats/order', { ids: ['b', 'a'] });
        useBeats().savePage({ intro: { fr: ' a ', en: 'b' }, faq: { fr: '', en: '' } });
        expect(api.put).toHaveBeenCalledWith('/api/admin/beats/page', { intro: { fr: 'a', en: 'b' }, faq: { fr: '', en: '' } });
    });
});
