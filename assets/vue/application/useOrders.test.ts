import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';
import { cents } from '../domain/cents.ts';

let scope: import('vue').EffectScope;
let calls: (RequestInit & { url: string; resolve: (response: Response) => void })[];
let useOrders: typeof import('./useOrders.ts').useOrders;
let useRefund: typeof import('./useRefund.ts').useRefund;
let useApi: typeof import('../infrastructure/useApi.ts').useApi;
let toasts: ReturnType<typeof import('./useToast.ts').useToast>['toasts'];

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers });
const flush = () => new Promise((resolve) => setTimeout(resolve));
const answer = async (url: string, response: Response) => {
    calls.findLast((call) => call.url === url)?.resolve(response);
    await flush();
};
const listUrl = (year: number) => `/api/admin/orders?year=${year}`;
const totalsUrl = (year: number) => `/api/admin/orders/totals?year=${year}`;
const year = new Date().getFullYear();

async function opened() {
    const state = scope.run(() => useOrders()) as ReturnType<typeof useOrders>;
    await answer(listUrl(year), json(['now']));
    await answer(totalsUrl(year), json('totals now'));
    await state.loaded;
    return state;
}

async function choose(state: ReturnType<typeof useOrders>, value: number) {
    state.year.value = value;
    await flush();
}

beforeEach(async () => {
    vi.resetModules();
    calls = [];
    vi.stubGlobal('window', { location: { assign: vi.fn() } });
    vi.stubGlobal('document', { body: { dataset: {} }, getElementById: () => null });
    vi.stubGlobal('fetch', vi.fn((url: string, options: RequestInit) => new Promise<Response>((resolve) => { calls.push({ url, ...options, resolve }); })));
    ({ useOrders } = await import('./useOrders.ts'));
    ({ useRefund } = await import('./useRefund.ts'));
    ({ useApi } = await import('../infrastructure/useApi.ts'));
    toasts = (await import('./useToast.ts')).useToast().toasts;
    scope = effectScope();
});

afterEach(() => {
    scope.stop();
    vi.unstubAllGlobals();
});

describe('a change of filter during a load', () => {
    it('keeps the last choice when an earlier answer arrives last', async () => {
        const state = await opened();
        await choose(state, year - 1);
        await choose(state, year - 2);
        expect(state.orders.value).toEqual(['now']);
        await answer(listUrl(year - 2), json(['older']));
        await answer(totalsUrl(year - 2), json('totals older'));
        await answer(listUrl(year - 1), json(['late']));
        await answer(totalsUrl(year - 1), json('totals late'));
        expect([state.orders.value, state.totals.value]).toEqual([['older'], 'totals older']);
    });

    it('keeps the chosen filters when a save refreshes every visited address', async () => {
        const state = await opened();
        await choose(state, year - 1);
        await answer(listUrl(year - 1), json(['before']));
        await answer(totalsUrl(year - 1), json('totals before'));
        const save = useApi().post('/x');
        const refreshed = { [listUrl(year - 1)]: ['chosen'], [totalsUrl(year - 1)]: 'totals chosen', [listUrl(year)]: ['other'], [totalsUrl(year)]: 'totals other' };
        await answer('/x', json({ data: null, refreshed }, 200, { 'X-Refreshed': '1' }));
        await save;
        expect([state.orders.value, state.totals.value]).toEqual([['chosen'], 'totals chosen']);
    });

    it('shows the choice made while a save was on its way', async () => {
        const state = await opened();
        const save = useApi().post('/x');
        await choose(state, year - 1);
        await answer('/x', json({ data: null, refreshed: { [listUrl(year)]: ['refreshed'], [totalsUrl(year)]: 'totals refreshed' } }, 200, { 'X-Refreshed': '1' }));
        await save;
        await answer(listUrl(year - 1), json(['before']));
        await answer(totalsUrl(year - 1), json('totals before'));
        await answer(listUrl(year - 1), json(['chosen']));
        await answer(totalsUrl(year - 1), json('totals chosen'));
        expect([state.orders.value, state.totals.value]).toEqual([['chosen'], 'totals chosen']);
    });

    it('keeps the previous answers and tells when the load fails', async () => {
        const state = await opened();
        await choose(state, year - 1);
        await answer(listUrl(year - 1), json({}, 500));
        await answer(totalsUrl(year - 1), json('totals before'));
        expect([state.orders.value, toasts.length]).toEqual([['now'], 1]);
    });
});

describe('a refund', () => {
    const send = () => scope.run(() => useRefund()) as ReturnType<typeof useRefund>;

    it('is sent once while it is on its way', async () => {
        const { sending, refund } = send();
        const first = refund('1', { amountCents: cents(100), reason: '' }, 'requested');
        await expect(refund('1', { amountCents: cents(100), reason: '' }, 'requested')).resolves.toBe(false);
        expect([sending.value, calls.length]).toEqual([true, 1]);
        await answer('/api/admin/orders/1/refunds', json({ refundId: 'r' }, 202));
        await expect(first).resolves.toBe(true);
        expect([sending.value, toasts.map((toast) => toast.message)]).toEqual([false, ['requested']]);
    });

    it('gives the reason of a refusal and can be sent again', async () => {
        const { sending, refund } = send();
        const refused = refund('1', { amountCents: cents(100), reason: '' }, 'requested');
        await answer('/api/admin/orders/1/refunds', json({ detail: 'Not refundable' }, 422));
        await expect(refused).resolves.toBe(false);
        expect([sending.value, toasts.map((toast) => toast.message)]).toEqual([false, ['Not refundable']]);
    });
});
