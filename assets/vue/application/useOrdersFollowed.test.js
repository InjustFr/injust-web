import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';

let scope;
let calls;
let useOrders;
let useApi;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
const flush = () => new Promise((resolve) => setTimeout(resolve));
const year = new Date().getFullYear();
const listUrl = (of) => `/api/admin/orders?year=${of}`;
const paidUrl = (of) => `/api/admin/orders?status=paid&year=${of}`;
const totalsUrl = (of) => `/api/admin/orders/totals?year=${of}`;

async function answer(url, body, status) {
    calls.findLast((call) => call.url === url).resolve(json(body, status));
    await flush();
}

async function choose(filter, value) {
    filter.value = value;
    await flush();
}

async function chosen(filter, value, urls) {
    await choose(filter, value);
    for (const url of urls) await answer(url, [url]);
}

async function opened() {
    const state = scope.run(() => useOrders());
    await answer(listUrl(year), ['now']);
    await answer(totalsUrl(year), 'totals now');
    await state.loaded;
    return state;
}

async function save() {
    const before = calls.length;
    useApi().post('/x');
    await flush();
    const asked = calls.slice(before);
    return [...JSON.parse(asked[0].headers['X-Refresh'] ?? '[]'), ...asked.slice(1).map((call) => call.url)].sort();
}

beforeEach(async () => {
    vi.resetModules();
    calls = [];
    vi.stubGlobal('window', { location: { assign: vi.fn() } });
    vi.stubGlobal('document', { body: { dataset: {} }, getElementById: () => null });
    vi.stubGlobal('fetch', vi.fn((url, options) => new Promise((resolve) => { calls.push({ url, ...options, resolve }); })));
    ({ useOrders } = await import('./useOrders.js'));
    ({ useApi } = await import('../infrastructure/useApi.js'));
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
