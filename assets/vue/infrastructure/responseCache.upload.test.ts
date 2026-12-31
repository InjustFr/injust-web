import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

let api: ReturnType<typeof import('./useApi.ts').useApi>;
let calls: (RequestInit & { url: string; resolve: (response: Response) => void })[];

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers });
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
    vi.stubGlobal('window', { addEventListener: () => {}, location: { assign: vi.fn() } });
    vi.stubGlobal('document', { getElementById: () => null });
    vi.stubGlobal('fetch', vi.fn((url: string, options: RequestInit) => new Promise<Response>((resolve) => { calls.push({ url, ...options, resolve }); })));
    api = (await import('./useApi.ts')).useApi();
});

afterEach(() => vi.unstubAllGlobals());

describe('an upload while a page loads', () => {
    it.each([
        ['unknown', false],
        ['known', true],
    ])('asks once more for an answer read before the upload, data %s before', async (_name, known) => {
        if (known) await loaded('/a', 'known');
        const target = ref(null);
        const shared = ref(null);
        const loads = Promise.all([api.load('/a', target), api.load('/a', shared)]);
        const sent = calls.length;
        const refreshing = api.refreshAll();
        answer(sent - 1, json('old'));
        await flush();
        expect([target.value, shared.value, calls.length]).toEqual(known ? ['known', 'known', sent + 1] : [null, null, sent + 1]);
        answer(sent, json('new'));
        await refreshing;
        await loads;
        await flush();
        expect([target.value, shared.value, calls.length]).toEqual(['new', 'new', sent + 1]);
    });

    it('asks each followed address once when nothing is in flight', async () => {
        const first = await loaded('/a', 'a');
        const second = await loaded('/b', 'b');
        const refreshing = api.refreshAll();
        expect(calls.map((call) => call.url)).toEqual(['/a', '/b', '/a', '/b']);
        answer(2, json('new a'));
        answer(3, json('new b'));
        await refreshing;
        expect([first.value, second.value, calls.length]).toEqual(['new a', 'new b', 4]);
    });

    it('ends on the state after a second upload made during the re-read of the first', async () => {
        const target = await loaded('/a', 'none');
        const first = api.refreshAll();
        const second = api.refreshAll();
        answer(1, json('first'));
        await flush();
        expect(target.value).toBe('none');
        answer(2, json('second'));
        await Promise.all([first, second]);
        expect([target.value, calls.length]).toEqual(['second', 3]);
    });

    it('keeps the known data and stops when the re-read fails', async () => {
        const target = ref(null);
        await loaded('/a', 'known', target);
        api.load('/a', target);
        const refreshing = api.refreshAll();
        answer(1, json('old'));
        await flush();
        answer(2, json({}, 500));
        await expect(refreshing).resolves.toBeUndefined();
        await flush();
        expect([target.value, calls.length]).toEqual(['known', 3]);
    });
});
