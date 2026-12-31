import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, ref } from 'vue';

let api: ReturnType<typeof import('./useApi.ts').useApi>;
let calls: (RequestInit & { url: string; headers: Record<string, string>; resolve: (response: Response) => void })[];
let assign: ReturnType<typeof vi.fn>;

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
    assign = vi.fn();
    vi.stubGlobal('window', { location: { assign } });
    vi.stubGlobal('document', { getElementById: () => null });
    vi.stubGlobal('fetch', vi.fn((url: string, options: RequestInit & { headers: Record<string, string> }) => new Promise<Response>((resolve) => { calls.push({ url, ...options, resolve }); })));
    api = (await import('./useApi.ts')).useApi();
});

afterEach(() => vi.unstubAllGlobals());

describe('a save while a page loads', () => {
    it.each([
        ['with the data still unknown', false],
        ['with the data already known', true],
    ])('asks again when the save answers first without refreshing the address, %s', async (name, known) => {
        if (known) await loaded('/a', 'known');
        const save = api.put('/b', {});
        const target = ref(null);
        const shared = ref(null);
        const loads = Promise.all([api.load('/a', target), api.load('/a', shared)]);
        const sent = calls.length;
        answer(sent - 2, saved({}));
        await save;
        answer(sent - 1, json('old'));
        await flush();
        expect(calls.length).toBe(sent + 1);
        expect(target.value).toBe(known ? 'known' : null);
        answer(sent, json('new'));
        await expect(loads).resolves.toEqual(known ? ['known', 'known'] : ['new', 'new']);
        await flush();
        expect([target.value, shared.value, calls.length]).toEqual(['new', 'new', sent + 1]);
    });

    it.each([
        ['unknown', false],
        ['known', true],
    ])('shows an answer that beats the save, then replaces it, data %s before', async (name, known) => {
        if (known) await loaded('/a', 'known');
        const save = api.put('/b', {});
        const target = ref(null);
        const done = api.load('/a', target);
        const sent = calls.length;
        answer(sent - 1, json('before'));
        await done;
        await flush();
        expect(target.value).toBe('before');
        answer(sent - 2, saved({}));
        await save;
        expect(calls.length).toBe(sent + 1);
        answer(sent, json('after'));
        await flush();
        expect(target.value).toBe('after');
    });

    it('asks again after the last of several saves', async () => {
        const first = api.put('/b', {});
        const second = api.put('/c', {});
        const target = ref(null);
        const done = api.load('/a', target);
        answer(0, saved({}));
        await first;
        answer(2, json('old'));
        await flush();
        answer(1, saved({}));
        await second;
        answer(3, json('older'));
        await flush();
        answer(4, json('new'));
        await expect(done).resolves.toBe('new');
        expect([target.value, calls.length]).toEqual(['new', 5]);
    });

    it('sends no second request when the save fails', async () => {
        const save = api.put('/b', {}).catch(() => 'refused');
        const target = ref(null);
        const done = api.load('/a', target);
        answer(0, json({}, 422));
        await expect(save).resolves.toBe('refused');
        answer(1, json('data'));
        await expect(done).resolves.toBe('data');
        expect([target.value, calls.length]).toEqual(['data', 2]);
    });

    it('rejects a first load whose new request fails', async () => {
        const save = api.put('/b', {});
        const done = api.load('/a', ref(null)).catch((error: { status?: number }) => error.status);
        answer(0, saved({}));
        await save;
        answer(1, json('old'));
        await flush();
        answer(2, json({}, 401));
        await expect(done).resolves.toBe(401);
        expect(assign).toHaveBeenCalledWith('/login');
    });

    it('keeps the data and the success of the save when the request it adds fails', async () => {
        const save = api.put('/b', {});
        const target = await loaded('/a', 'before');
        answer(0, saved({}, 'done'));
        await expect(save).resolves.toBe('done');
        answer(2, json({}, 500));
        await flush();
        expect(target.value).toBe('before');
    });

    it('sends no request for a page left before the save finished', async () => {
        const save = api.put('/b', {});
        const scope = effectScope();
        await scope.run(() => loaded('/a', 'data'));
        scope.stop();
        answer(0, saved({}));
        await save;
        expect(calls.length).toBe(2);
    });
});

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
