import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

let api: ReturnType<typeof import('./useApi.ts').useApi>;
let calls: (RequestInit & { url: string; headers: Record<string, string>; resolve: (response: Response) => void })[];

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
    vi.stubGlobal('window', { location: { assign: vi.fn() } });
    vi.stubGlobal('document', { getElementById: () => null });
    vi.stubGlobal('fetch', vi.fn((url: string, options: RequestInit & { headers: Record<string, string> }) => new Promise<Response>((resolve) => { calls.push({ url, ...options, resolve }); })));
    api = (await import('./useApi.ts')).useApi();
});

afterEach(() => vi.unstubAllGlobals());

describe('an answer that cannot be read', () => {
    const cut = () => new Response('<html></html>');

    it('fails a first load, and the next one asks again', async () => {
        const target = ref<unknown>(null);
        const first = api.load('/a', target);
        answer(0, cut());
        await expect(first).rejects.toMatchObject({ status: 200 });
        await loaded('/a', 'data', target);
        expect([target.value, calls.length]).toEqual(['data', 2]);
    });

    it('keeps the shown data on a reload, and is not remembered', async () => {
        const target = await loaded('/a', 'before');
        await api.load('/a', target);
        answer(1, cut());
        await flush();
        const next = ref<unknown>(null);
        await api.load('/a', next);
        expect([target.value, next.value]).toEqual(['before', 'before']);
    });

    it('fails the save and keeps the shown data', async () => {
        const target = await loaded('/a', 'before');
        const save = api.put('/b', {});
        answer(1, cut());
        await expect(save).rejects.toMatchObject({ message: '', status: 200 });
        expect([target.value, calls.length]).toEqual(['before', 2]);
    });

    it('keeps the shown data when the request a save adds gets one', async () => {
        const target = await loaded('/a', 'before');
        const save = api.put('/b', {});
        answer(1, saved({}));
        await save;
        answer(2, cut());
        await flush();
        expect(target.value).toBe('before');
    });
});
