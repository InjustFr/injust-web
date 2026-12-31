import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';

const ADDRESSES = ['settings', 'music', 'lessons', 'production', 'beats', 'messages'].map((area) => `/api/admin/${area}`);

let calls;
let preload;
let useDashboard;
let useAdminShell;
let useApi;
let useLessons;

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers });
const flush = () => new Promise((resolve) => setTimeout(resolve));
const answer = async (url, response) => {
    calls.findLast((call) => call.url === url).resolve(response);
    await flush();
};

beforeEach(async () => {
    vi.resetModules();
    calls = [];
    preload = {};
    vi.stubGlobal('window', { location: { assign: vi.fn() } });
    vi.stubGlobal('document', {
        body: { dataset: {} },
        getElementById: (id) => (id === 'app-preload' ? { textContent: JSON.stringify(preload), remove: () => {} } : null),
    });
    vi.stubGlobal('fetch', vi.fn((url, options) => new Promise((resolve) => { calls.push({ url, ...options, resolve }); })));
    ({ useDashboard } = await import('./useDashboard.js'));
    ({ useAdminShell } = await import('./useAdminShell.js'));
    ({ useLessons } = await import('./useLessons.js'));
    ({ useApi } = await import('../infrastructure/useApi.js'));
});

afterEach(() => vi.unstubAllGlobals());

describe('the dashboard', () => {
    it('reads each address once, the messages shared with the shell', async () => {
        const scope = effectScope();
        const state = scope.run(() => {
            useAdminShell();
            return useDashboard();
        });
        expect(calls.map((call) => call.url).toSorted()).toEqual(ADDRESSES.toSorted());
        for (const url of ADDRESSES) await answer(url, json(url));
        await state.loaded;
        expect([state.settings, state.music, state.lessons, state.production, state.beats, state.messages].map((target) => target.value))
            .toEqual(ADDRESSES);
        scope.stop();
    });

    it('takes the preloaded answers without a request', async () => {
        preload = Object.fromEntries(ADDRESSES.map((url) => [url, url]));
        const state = effectScope().run(() => useDashboard());
        await state.loaded;
        expect([state.settings.value, state.messages.value, calls.length]).toEqual(['/api/admin/settings', '/api/admin/messages', 0]);
    });

    it('leaves the next page following its address once it closes', async () => {
        preload = Object.fromEntries(ADDRESSES.map((url) => [url, 'before']));
        const dashboard = effectScope();
        await dashboard.run(() => useDashboard()).loaded;
        const page = effectScope().run(() => useLessons());
        await page.load();
        dashboard.stop();
        const save = useApi().post('/x');
        await answer('/x', json({ data: null, refreshed: { '/api/admin/lessons': 'after' } }, 200, { 'X-Refreshed': '1' }));
        await save;
        expect(page.lessons.value).toBe('after');
    });
});
