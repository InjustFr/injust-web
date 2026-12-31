import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';

const ADDRESSES = ['settings', 'music', 'lessons', 'production', 'beats', 'messages'].map((area) => `/api/admin/${area}`);

let calls: (RequestInit & { url: string; resolve: (response: Response) => void })[];
let preload: Record<string, unknown>;
let useDashboard: typeof import('./useDashboard.ts').useDashboard;
let useAdminShell: typeof import('./useAdminShell.ts').useAdminShell;
let useApi: typeof import('../infrastructure/useApi.ts').useApi;
let useLessons: typeof import('./useLessons.ts').useLessons;

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers });
const flush = () => new Promise((resolve) => setTimeout(resolve));
const answer = async (url: string, response: Response) => {
    calls.findLast((call) => call.url === url)?.resolve(response);
    await flush();
};

beforeEach(async () => {
    vi.resetModules();
    calls = [];
    preload = {};
    vi.stubGlobal('window', { location: { assign: vi.fn() } });
    vi.stubGlobal('document', {
        body: { dataset: {} },
        getElementById: (id: string) => (id === 'app-preload' ? { textContent: JSON.stringify(preload), remove: () => {} } : null),
    });
    vi.stubGlobal('fetch', vi.fn((url: string, options: RequestInit) => new Promise<Response>((resolve) => { calls.push({ url, ...options, resolve }); })));
    ({ useDashboard } = await import('./useDashboard.ts'));
    ({ useAdminShell } = await import('./useAdminShell.ts'));
    ({ useLessons } = await import('./useLessons.ts'));
    ({ useApi } = await import('../infrastructure/useApi.ts'));
});

afterEach(() => vi.unstubAllGlobals());

describe('the dashboard', () => {
    it('reads each address once, the messages shared with the shell', async () => {
        const scope = effectScope();
        const state = scope.run(() => {
            useAdminShell();
            return useDashboard();
        }) as NonNullable<ReturnType<typeof useDashboard>> & { open: ReturnType<typeof useAdminShell>['open'] };
        expect(calls.map((call) => call.url).toSorted()).toEqual(ADDRESSES.toSorted());
        for (const url of ADDRESSES) await answer(url, json(url));
        await state.loaded;
        expect([state.settings, state.music, state.lessons, state.production, state.beats, state.messages].map((target) => target.value))
            .toEqual(ADDRESSES);
        scope.stop();
    });

    it('takes the preloaded answers without a request', async () => {
        preload = Object.fromEntries(ADDRESSES.map((url) => [url, url]));
        const state = effectScope().run(() => useDashboard()) as ReturnType<typeof useDashboard>;
        await state.loaded;
        expect([state.settings.value, state.messages.value, calls.length]).toEqual(['/api/admin/settings', '/api/admin/messages', 0]);
    });

    it('leaves the next page following its address once it closes', async () => {
        preload = Object.fromEntries(ADDRESSES.map((url) => [url, 'before']));
        const dashboard = effectScope();
        await (dashboard.run(() => useDashboard()) as ReturnType<typeof useDashboard>).loaded;
        const page = effectScope().run(() => useLessons()) as ReturnType<typeof useLessons>;
        await page.load();
        dashboard.stop();
        const save = useApi().post('/x');
        await answer('/x', json({ data: null, refreshed: { '/api/admin/lessons': 'after' } }, 200, { 'X-Refreshed': '1' }));
        await save;
        expect(page.lessons.value).toBe('after');
    });
});
