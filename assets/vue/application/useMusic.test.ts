import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
const api = vi.hoisted(() => {
    Object.assign(globalThis, { document: { body: { dataset: {} }, getElementById: () => null, createElement: () => ({}) } });
    return { load: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() };
});
vi.mock('../infrastructure/useApi.ts', () => ({ useApi: () => api }));

import { ApiError } from '../infrastructure/http.ts';
import { useMusic, useSocialLinks, useTexts, useVideos } from './useMusic.ts';
import { useToast } from './useToast.ts';
import { hasUnsaved } from './useUnsaved.ts';
import type { MusicAdmin, MusicText } from '../domain/musicForm.ts';

const ids = (body: { ids: string[] }) => body.ids.join('');
const listed = (order: string) => [...order].map((id) => ({ id }));

let music: ReturnType<typeof useMusic>['music'];
let answers: { accept: () => void; reject: () => void }[];

beforeEach(() => {
    Object.values(api).forEach((mock) => mock.mockReset());
    useToast().toasts.splice(0);
    api.load.mockImplementation(async (url: string, target: { value: unknown }) => { target.value = { videos: listed('abc'), socialLinks: [] }; });
    answers = [];
    api.put.mockImplementation((url: string, body: { ids: string[] }) => new Promise<void>((resolve, reject) => {
        answers.push({
            accept: () => { music.value = { ...(music.value as MusicAdmin), videos: listed(ids(body)) as MusicAdmin['videos'] }; resolve(); },
            reject: () => reject(new ApiError('refused', 422)),
        });
    }));
    ({ music } = useMusic());
});

afterEach(() => vi.clearAllMocks());

const flush = () => new Promise((resolve) => setTimeout(resolve));
const sent = () => api.put.mock.calls.map(([, body]) => ids(body));
const onScreen = () => (music.value?.videos ?? []).map(({ id }) => id).join('');

describe('moves', () => {
    it('counts two quick moves, the second computed from the first', async () => {
        const { move } = useVideos();
        move('a', 1);
        const done = move('a', 1);
        await flush();
        expect(sent()).toEqual(['bac']);
        answers[0]?.accept();
        await flush();
        expect(sent()).toEqual(['bac', 'bca']);
        answers[1]?.accept();
        await done;
        expect(onScreen()).toBe('bca');
        expect(api.put).toHaveBeenLastCalledWith('/api/admin/music/videos/order', { ids: ['b', 'c', 'a'] });
    });

    it('keeps a move whose answer does not refresh the list', async () => {
        api.put.mockResolvedValue(null);
        const { move } = useVideos();
        move('a', 1);
        await move('c', -1);
        expect(sent()).toEqual(['bac', 'bca']);
    });

    it('sends the second move from the server order when the first is refused', async () => {
        const { move } = useVideos();
        move('a', 1);
        const done = move('c', -1);
        await flush();
        answers[0]?.reject();
        await flush();
        expect(useToast().toasts.map((toast) => toast.message)).toEqual(['refused']);
        expect(sent()).toEqual(['bac', 'acb']);
        answers[1]?.accept();
        await done;
        expect(onScreen()).toBe('acb');
    });
});

describe('adding', () => {
    it('counts a typed link as unsaved, not a picked network, and keeps what was typed while adding', async () => {
        const scope = effectScope();
        const links = scope.run(() => useSocialLinks()) as ReturnType<typeof useSocialLinks>;
        links.form.value.network = 'tiktok';
        expect(hasUnsaved()).toBe(false);
        links.form.value.url = 'https://a.test';
        expect(hasUnsaved()).toBe(true);
        api.post.mockImplementation(async () => { links.form.value.label = 'next'; });
        await links.add();
        expect(links.form.value).toEqual({ network: 'instagram', url: '', label: 'next' });
        expect(hasUnsaved()).toBe(true);
        scope.stop();
    });

    it('empties the form after a video is added', async () => {
        api.post.mockResolvedValue({});
        const videos = useVideos();
        Object.assign(videos.form.value, { url: ' https://youtu.be/x ', title: ' Live ' });
        await videos.add();
        expect(api.post).toHaveBeenCalledWith('/api/admin/music/videos', { url: 'https://youtu.be/x', title: 'Live' });
        expect(videos.form.value).toEqual({ url: '', title: '' });
    });

    it('keeps the typed text and shows the refused field', async () => {
        api.post.mockRejectedValue(new ApiError('Invalid', 422, [{ propertyPath: 'url', title: 'Https only' }]));
        const links = useSocialLinks();
        links.form.value.url = 'http://x';
        await links.add();
        expect(links.errors.value).toEqual({ url: 'Https only' });
        expect(links.form.value.url).toBe('http://x');
        expect(links.saving.value).toBe(false);
    });
});

describe('texts', () => {
    it('keeps the typed text when the music data is refreshed', async () => {
        const blank = { fr: '', en: '' };
        const saved: MusicText = { tagline: blank, manifesto: blank, bio: blank, hooks: [], portrait: null };
        const text = ref(saved);
        const { form } = useTexts(() => text.value);
        form.tagline.fr = 'Typed';
        text.value = { ...saved, bio: { fr: 'New bio', en: '' }, portrait: '01X' };
        await nextTick();
        expect(form.tagline.fr).toBe('Typed');
        expect(form.bio.fr).toBe('New bio');
    });
});
