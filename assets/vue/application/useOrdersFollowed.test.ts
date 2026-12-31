import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';

let scope: import('vue').EffectScope;
let calls: (RequestInit & { url: string; headers: Record<string, string>; resolve: (response: Response) => void })[];
let useOrders: typeof import('./useOrders.ts').useOrders;
let useApi: typeof import('../infrastructure/useApi.ts').useApi;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const flush = () => new Promise((resolve) => setTimeout(resolve));
const year = new Date().getFullYear();
const listUrl = (of: number) => `/api/admin/orders?year=${of}`;
const paidUrl = (of: number) => `/api/admin/orders?status=paid&year=${of}`;
const totalsUrl = (of: number) => `/api/admin/orders/totals?year=${of}`;

async function answer(url: string, body: unknown, status?: number) {
    calls.findLast((call) => call.url === url)?.resolve(json(body, status));
    await flush();
}

async function choose<V>(filter: { value: V }, value: V) {
    filter.value = value;
    await flush();
}

async function chosen<V>(filter: { value: V }, value: V, urls: string[]) {
    await choose(filter, value);
    for (const url of urls) await answer(url, [url]);
}

async function opened() {
    const state = scope.run(() => useOrders()) as ReturnType<typeof useOrders>;
    await answer(listUrl(year), ['now']);
    await answer(totalsUrl(year), 'totals now');
    await state.loaded;
    return state;
}

async function save() {
    useApi().post('/x');
    await flush();
    return JSON.parse(calls.at(-1)?.headers['X-Refresh'] ?? '[]').sort();
}

beforeEach(async () => {
    vi.resetModules();
    calls = [];
    vi.stubGlobal('window', { location: { assign: vi.fn() } });
    vi.stubGlobal('document', { body: { dataset: {} }, getElementById: () => null });
    vi.stubGlobal('fetch', vi.fn((url: string, options: RequestInit & { headers: Record<string, string> }) => new Promise<Response>((resolve) => { calls.push({ url, ...options, resolve }); })));
    ({ useOrders } = await import('./useOrders.ts'));
    ({ useApi } = await import('../infrastructure/useApi.ts'));
    scope = effectScope();
});

afterEach(() => {
    scope.stop();
    vi.unstubAllGlobals();
});

describe('the orders addresses a save asks for', () => {
    it('are none once the page is left', async () => {
        const state = await opened();
        await chosen(state.year, year - 1, [listUrl(year - 1), totalsUrl(year - 1)]);
        await chosen(state.status, 'paid', [paidUrl(year - 1)]);
        scope.stop();
        expect(await save()).toEqual([]);
        await answer('/x', {});
        expect(calls.at(-1)?.url).toBe('/x');
    });

    it('are only those of the list and the totals on screen', async () => {
        const state = await opened();
        await chosen(state.year, year - 1, [listUrl(year - 1), totalsUrl(year - 1)]);
        await chosen(state.status, 'paid', [paidUrl(year - 1)]);
        expect(await save()).toEqual([totalsUrl(year - 1), paidUrl(year - 1)]);
    });

    it('leave out a choice replaced before its answer', async () => {
        const state = await opened();
        await choose(state.year, year - 1);
        await choose(state.year, year - 2);
        expect(await save()).toEqual([totalsUrl(year - 2), totalsUrl(year), listUrl(year - 2), listUrl(year)]);
    });

    it('are those of what stayed on screen after a failed load', async () => {
        const state = await opened();
        await choose(state.year, year - 1);
        await answer(listUrl(year - 1), {}, 500);
        await answer(totalsUrl(year - 1), 'totals before');
        expect(await save()).toEqual([totalsUrl(year - 1), listUrl(year)]);
    });

    it('include again a filter chosen a second time', async () => {
        const state = await opened();
        await chosen(state.year, year - 1, [listUrl(year - 1), totalsUrl(year - 1)]);
        await choose(state.year, year);
        expect([state.orders.value, state.totals.value]).toEqual([['now'], 'totals now']);
        await answer(listUrl(year), ['updated']);
        await answer(totalsUrl(year), 'totals updated');
        expect([state.orders.value, state.totals.value]).toEqual([['updated'], 'totals updated']);
        expect(await save()).toEqual([totalsUrl(year), listUrl(year)]);
    });
});
