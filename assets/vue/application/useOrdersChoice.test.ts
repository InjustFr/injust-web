import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';

let scope: import('vue').EffectScope;
let calls: { url: string; resolve: (response: Response) => void }[];
let useOrders: typeof import('./useOrders.ts').useOrders;
let toasts: ReturnType<typeof import('./useToast.ts').useToast>['toasts'];

const flush = () => new Promise((resolve) => setTimeout(resolve));
const year = new Date().getFullYear();
const listUrl = (of: number, status = '') => `/api/admin/orders?${status && `status=${status}&`}year=${of}`;
const totalsUrl = (of: number) => `/api/admin/orders/totals?year=${of}`;

async function answer(url: string, body: unknown, status = 200) {
    calls.findLast((call) => call.url === url)?.resolve(new Response(JSON.stringify(body), { status }));
    await flush();
}

async function opened() {
    const state = scope.run(() => useOrders()) as ReturnType<typeof useOrders>;
    await answer(listUrl(year), ['now']);
    await answer(totalsUrl(year), 'totals now');
    await state.loaded;
    return state;
}

async function choose<V>(filter: { value: V }, value: V) {
    filter.value = value;
    await flush();
}

const screen = (state: ReturnType<typeof useOrders>) => [state.year.value, state.status.value, state.shownYear.value, state.orders.value, state.totals.value];
const untouched = [year, '', year, ['now'], 'totals now'];

beforeEach(async () => {
    vi.resetModules();
    calls = [];
    vi.stubGlobal('window', { location: { assign: vi.fn() } });
    vi.stubGlobal('document', { body: { dataset: {} }, getElementById: () => null });
    vi.stubGlobal('fetch', vi.fn((url: string) => new Promise<Response>((resolve) => { calls.push({ url, resolve }); })));
    ({ useOrders } = await import('./useOrders.ts'));
    toasts = (await import('./useToast.ts')).useToast().toasts;
    scope = effectScope();
});

afterEach(() => {
    scope.stop();
    vi.unstubAllGlobals();
});

describe('a new choice of year or status', () => {
    it('changes the orders, the totals and the heading year together', async () => {
        const state = await opened();
        await choose(state.year, year - 1);
        await answer(totalsUrl(year - 1), 'totals before');
        expect(screen(state)).toEqual([year - 1, '', year, ['now'], 'totals now']);
        await answer(listUrl(year - 1), []);
        expect(screen(state)).toEqual([year - 1, '', year - 1, [], 'totals before']);
    });

    it.each([['orders', 500, 200], ['totals', 200, 500], ['both', 500, 500]])('goes back to what is on screen when the %s fail', async (_, list, totals) => {
        const state = await opened();
        await choose(state.year, year - 1);
        await answer(totalsUrl(year - 1), 'totals before', totals);
        await answer(listUrl(year - 1), ['before'], list);
        expect([screen(state), toasts.length]).toEqual([untouched, 1]);
    });

    it('goes back to the status on screen when it fails', async () => {
        const state = await opened();
        await choose(state.status, 'paid');
        await answer(listUrl(year, 'paid'), {}, 500);
        expect([screen(state), toasts.length]).toEqual([untouched, 1]);
    });

    it('ignores the failure of a replaced choice', async () => {
        const state = await opened();
        await choose(state.year, year - 1);
        await choose(state.year, year - 2);
        await answer(listUrl(year - 1), {}, 500);
        expect([screen(state), toasts.length]).toEqual([[year - 2, '', year, ['now'], 'totals now'], 0]);
        await answer(listUrl(year - 2), ['older']);
        await answer(totalsUrl(year - 2), 'totals older');
        expect(screen(state)).toEqual([year - 2, '', year - 2, ['older'], 'totals older']);
    });

    it('is loaded again when chosen after its failure', async () => {
        const state = await opened();
        await choose(state.year, year - 1);
        await answer(listUrl(year - 1), {}, 500);
        await choose(state.year, year - 1);
        await answer(listUrl(year - 1), ['before']);
        await answer(totalsUrl(year - 1), 'totals before');
        expect(screen(state)).toEqual([year - 1, '', year - 1, ['before'], 'totals before']);
    });
});
