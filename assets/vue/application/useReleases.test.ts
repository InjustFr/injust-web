import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const api = vi.hoisted(() => {
    Object.assign(globalThis, { document: { body: { dataset: {} }, getElementById: () => null, createElement: () => ({}) } });
    return { load: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() };
});
vi.mock('../infrastructure/useApi.ts', () => ({ useApi: () => api }));

import { t } from '../i18n/index.ts';
import { ApiError } from '../infrastructure/http.ts';
import { useReleaseForm } from './useReleases.ts';
import { useToast } from './useToast.ts';
import type { Release } from '../domain/musicForm.ts';

const messages = () => useToast().toasts.map((toast) => toast.message);

beforeEach(() => {
    Object.values(api).forEach((mock) => mock.mockReset());
    useToast().toasts.splice(0);
    vi.stubGlobal('Image', class {
        naturalWidth = 1600;
        naturalHeight = 900;
        onload: () => void = () => {};
        set src(value: string) { queueMicrotask(() => this.onload()); }
    });
});

afterEach(() => vi.unstubAllGlobals());

describe('saving a release', () => {
    it('creates a new release once and hands its id back', async () => {
        api.post.mockResolvedValue({ id: '01NEW' });
        const onSaved = vi.fn();
        const release = useReleaseForm(() => null);
        release.form.title = ' Riot ';
        expect(await release.save(onSaved)).toBe(true);
        expect(api.post).toHaveBeenCalledTimes(1);
        expect(api.post.mock.calls[0]).toEqual(['/api/admin/music/releases', expect.objectContaining({ title: 'Riot', slug: null })]);
        expect(api.put).not.toHaveBeenCalled();
        expect(onSaved).toHaveBeenCalledWith('01NEW');
        expect(messages()).toEqual([t('admin.music.saved')]);
    });

    it('keeps what was typed when a field is refused, then clears the message', async () => {
        api.put.mockRejectedValueOnce(new ApiError('Slug taken', 422, [{ propertyPath: 'slug', title: 'Taken' }]));
        const onSaved = vi.fn();
        const release = useReleaseForm(() => ({ id: '01OLD', title: 'Old', slug: 'old', type: 'ep' as const, releaseDate: '2026-01-01', description: { fr: '', en: '' }, tracks: [], links: [] }) as Partial<Release> as Release);
        release.reset();
        release.form.title = 'Typed';
        expect(await release.save(onSaved)).toBe(false);
        expect(release.errors.value).toEqual({ slug: 'Taken' });
        expect(release.form.title).toBe('Typed');
        expect(release.saving.value).toBe(false);
        expect(onSaved).not.toHaveBeenCalled();
        expect(messages()).toEqual(['Slug taken']);

        api.put.mockResolvedValueOnce({ id: '01OLD' });
        await release.save(onSaved);
        expect(release.errors.value).toEqual({});
        expect(api.put).toHaveBeenLastCalledWith('/api/admin/music/releases/01OLD', expect.objectContaining({ title: 'Typed' }));
    });
});

describe('sending a cover', () => {
    const file = () => [new Blob(['x'])];

    it('opens the framing window on the new image', async () => {
        api.post.mockResolvedValue({ cover: '01COVER' });
        const release = useReleaseForm(() => ({ id: '01OLD' }) as Release);
        await release.upload(file());
        expect(api.post).toHaveBeenCalledWith('/api/admin/music/releases/01OLD/cover', expect.any(FormData));
        expect(release.framing.state).toEqual({ kind: 'cover', open: true, imageId: '01COVER' });
    });

    it('shows the refusal and leaves the framing window closed', async () => {
        api.post.mockRejectedValue(new ApiError('Not an image', 422));
        const release = useReleaseForm(() => ({ id: '01OLD' }) as Release);
        await release.upload(file());
        expect(messages()).toEqual(['Not an image']);
        expect(release.framing.state.open).toBe(false);
    });

    it('sends nothing without a file', () => {
        useReleaseForm(() => ({ id: '01OLD' }) as Release).upload([]);
        expect(api.post).not.toHaveBeenCalled();
    });
});
