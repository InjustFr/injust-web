import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, ref } from 'vue';

let api: ReturnType<typeof import('./useApi.ts').useApi>;
let calls: (RequestInit & { url: string; headers: Record<string, string>; resolve: (response: Response) => void })[];
let assign: ReturnType<typeof vi.fn>;
let preload: Record<string, unknown> | null;

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers });
const saved = (refreshed: Record<string, unknown>, data: unknown = null) => json({ data, refreshed }, 200, { 'X-Refreshed': '1' });
const answer = (index: number, response: Response) => calls[index]?.resolve(response);
const flush = () => new Promise((resolve) => setTimeout(resolve));

async function loaded(url: string, data: unknown, target = ref<unknown>(null)) {
    const done = api.load(url, target);
    answer(calls.length - 1, json(data));
    await done;
    return target;
}

beforeEach(async () => {
    vi.resetModules();
    calls = [];
    preload = null;
    assign = vi.fn();
    vi.stubGlobal('window', { addEventListener: () => {}, location: { assign } });
    vi.stubGlobal('document', { getElementById: () => (preload ? { textContent: JSON.stringify(preload), remove: () => { preload = null; } } : null) });
    vi.stubGlobal('fetch', vi.fn((url: string, options: RequestInit & { headers: Record<string, string> }) => new Promise<Response>((resolve) => { calls.push({ url, ...options, resolve }); })));
    api = (await import('./useApi.ts')).useApi();
});

afterEach(() => vi.unstubAllGlobals());

describe('response memory', () => {
    it('drops an answer asked for before a save', async () => {
        const target = await loaded('/a', 'old');
        const late = api.load('/a', target);
        await late;
        const save = api.put('/b', {});
        answer(2, saved({ '/a': 'new' }));
        await save;
        answer(1, json('old'));
        await flush();
        expect(target.value).toBe('new');
        expect(calls.length).toBe(3);
        const next = ref(null);
        await api.load('/a', next);
        expect(next.value).toBe('new');
    });

    it('shows the answers refreshed by a save everywhere, and asks for the followed addresses', async () => {
        const first = await loaded('/a', 1);
        const second = ref(null);
        await api.load('/a', second);
        answer(1, json(1));
        await flush();
        const save = api.post('/b', { x: 1 });
        expect(JSON.parse(calls[2]?.headers['X-Refresh'] ?? '')).toEqual(['/a']);
        answer(2, saved({ '/a': 2 }, 'done'));
        await expect(save).resolves.toBe('done');
        expect([first.value, second.value, calls.length]).toEqual([2, 2, 3]);
    });

    it('uses a preloaded answer once', async () => {
        preload = { '/a': 'preloaded' };
        const target = ref(null);
        await expect(api.load('/a', target)).resolves.toBe('preloaded');
        expect([target.value, calls.length]).toEqual(['preloaded', 0]);
        await api.load('/a', target);
        expect(calls.length).toBe(1);
    });

    it('shows the known answer at once, and keeps it when the refresh fails', async () => {
        await loaded('/a', 'known');
        const target = ref(null);
        const done = api.load('/a', target);
        expect(target.value).toBe('known');
        answer(1, json({}, 500));
        await expect(done).resolves.toBe('known');
        await flush();
        expect(target.value).toBe('known');
    });

    it('sends one request for overlapping loads and forgets a removed follower', async () => {
        const scope = effectScope();
        const both = scope.run(() => [api.load('/a', ref(null)), api.load('/a', ref(null))]) ?? [];
        expect(calls.length).toBe(1);
        answer(0, json(1));
        await Promise.all(both);
        scope.stop();
        api.del('/b');
        expect(calls[1]?.headers['X-Refresh']).toBeUndefined();
    });

    it('works on when a page is left while its data is on its way', async () => {
        const save = api.put('/b', {});
        const scope = effectScope();
        const done = scope.run(() => api.load('/a', ref(null)));
        scope.stop();
        answer(0, saved({}));
        await save;
        answer(1, json('old'));
        await flush();
        answer(2, json('new'));
        await expect(done).resolves.toBe('new');
        await expect(loaded('/c', 'next')).resolves.toHaveProperty('value', 'next');
    });

    it('keeps a known answer and the success of the save when the request asked again fails', async () => {
        await loaded('/a', 'known');
        const save = api.put('/b', {});
        const target = ref(null);
        await api.load('/a', target);
        answer(1, saved({}, 'done'));
        await expect(save).resolves.toBe('done');
        answer(2, json('old'));
        await flush();
        answer(3, json({}, 500));
        await flush();
        expect([target.value, calls.length]).toEqual(['known', 4]);
    });
});

describe('a 401', () => {
    it.each([
        ['load', () => api.load('/a', ref(null))],
        ['save', () => api.put('/a', {})],
    ])('of a %s goes to the login and reaches the caller', async (name, act) => {
        const done = act().catch((error: { status?: number }) => error) as Promise<{ status?: number }>;
        answer(0, json({}, 401));
        expect((await done).status).toBe(401);
        expect(assign).toHaveBeenCalledWith('/login');
    });
});
