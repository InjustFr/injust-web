import { expect, it, vi } from 'vitest';

const api = vi.hoisted(() => {
    Object.assign(globalThis, { document: { body: { dataset: {} }, getElementById: () => null, createElement: () => ({}) } });
    return { load: vi.fn(), get: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() };
});
vi.mock('../infrastructure/useApi.ts', () => ({ useApi: () => api }));

import { useLessons } from './useLessons.ts';

it('counts two quick moves of an offer', async () => {
    let target: { value: unknown };
    api.load.mockImplementation((url, ref) => {
        target = ref;
        ref.value = { offers: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] };
    });
    api.put.mockImplementation(async (url, { ids }) => {
        await new Promise((resolve) => setTimeout(resolve));
        target.value = { offers: ids.map((id: string) => ({ id })) };
    });
    const { load, moveOffer } = useLessons();
    await load();

    moveOffer('a', 1);
    await moveOffer('a', 1);

    expect(api.put.mock.calls).toEqual([
        ['/api/admin/lessons/offers/order', { ids: ['b', 'a', 'c'] }],
        ['/api/admin/lessons/offers/order', { ids: ['b', 'c', 'a'] }],
    ]);
});
