import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => {
    globalThis.document = { body: { dataset: {} }, getElementById: () => null, createElement: () => ({}) };
    return { load: vi.fn(), get: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() };
});
vi.mock('../infrastructure/useApi.js', () => ({ useApi: () => api }));

import { t } from '../i18n/index.js';
import { ApiError } from '../infrastructure/http.js';
import { useProduction } from './useProduction.js';
import { useToast } from './useToast.js';

const form = { title: ' Song ', artist: 'Band', roles: ['mix'], year: '2024', url: '' };
const URL = '/api/admin/production/portfolio';
const lastToast = () => useToast().toasts.at(-1);
const refused = () => new ApiError('Refused.', 422, [{ propertyPath: 'title', title: 'Too long.' }]);

let target;

beforeEach(async () => {
    Object.values(api).forEach((mock) => mock.mockReset());
    useToast().toasts.splice(0);
    api.load.mockImplementation((url, ref) => {
        target = ref;
        ref.value = { services: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], portfolio: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], page: {} };
    });
    await useProduction().load();
});

describe('saveItem', () => {
    it('creates a new item', async () => {
        const result = await useProduction().saveItem(undefined, form);
        expect(result).toEqual({ done: true, errors: {} });
        expect(api.post).toHaveBeenCalledExactlyOnceWith(URL, expect.objectContaining({ artist: 'Band' }));
        expect(api.put).not.toHaveBeenCalled();
        expect(lastToast().message).toBe(t('admin.production.saved'));
    });

    it('updates an existing item', async () => {
        expect((await useProduction().saveItem('a', form)).done).toBe(true);
        expect(api.put).toHaveBeenCalledExactlyOnceWith(`${URL}/a`, expect.objectContaining({ artist: 'Band' }));
        expect(api.post).not.toHaveBeenCalled();
    });

    it('gives back the message of a refused field', async () => {
        api.put.mockRejectedValue(refused());
        expect(await useProduction().saveItem('a', form)).toEqual({ done: false, errors: { title: 'Too long.' } });
        expect(useToast().toasts.map((toast) => toast.message)).toEqual(['Refused.']);
    });
});

describe('addCover', () => {
    const files = [new Blob(['x'])];

    it('sends the file and hands the new cover to the framing', async () => {
        const framing = { uploaded: vi.fn() };
        api.post.mockResolvedValue({ cover: '01NEW' });
        await useProduction().addCover('a', files, framing);
        expect(api.post).toHaveBeenCalledExactlyOnceWith(`${URL}/a/cover`, expect.any(FormData));
        expect(framing.uploaded).toHaveBeenCalledExactlyOnceWith('01NEW');
        expect(lastToast().message).toBe(t('admin.production.saved'));
    });

    it('does not frame a refused cover', async () => {
        const framing = { uploaded: vi.fn() };
        api.post.mockRejectedValue(new ApiError('Not an image.', 422));
        await useProduction().addCover('a', files, framing);
        expect(framing.uploaded).not.toHaveBeenCalled();
        expect(lastToast().message).toBe('Not an image.');
    });

    it('sends nothing when the file choice is cancelled', () => {
        useProduction().addCover('a', [], { uploaded: vi.fn() });
        expect(api.post).not.toHaveBeenCalled();
    });
});

describe.each([
    ['services', 'moveService', '/api/admin/production/services/order'],
    ['portfolio', 'moveItem', `${URL}/order`],
])('two quick moves of %s', (list, method, url) => {
    let answers;
    const stored = () => target.value[list].map((entry) => entry.id);

    beforeEach(() => {
        answers = [];
        api.put.mockImplementation((_, { ids }) => new Promise((resolve, reject) => {
            answers.push({
                accept: () => {
                    target.value = { ...target.value, [list]: ids.map((id) => ({ id })) };
                    resolve();
                },
                refuse: () => reject(new ApiError('Refused.', 422)),
            });
        }));
    });

    const moveTwice = async (first) => {
        useProduction()[method]('a', 1);
        const done = useProduction()[method]('a', 1);
        await vi.waitFor(() => expect(answers).toHaveLength(1));
        answers[0][first]();
        await vi.waitFor(() => expect(answers).toHaveLength(2));
        answers[1].accept();
        await done;
    };

    it('counts both', async () => {
        await moveTwice('accept');
        expect(api.put.mock.calls).toEqual([[url, { ids: ['b', 'a', 'c'] }], [url, { ids: ['b', 'c', 'a'] }]]);
        expect(stored()).toEqual(['b', 'c', 'a']);
    });

    it('computes the second from the stored order when the first is refused', async () => {
        await moveTwice('refuse');
        expect(api.put.mock.calls[1]).toEqual([url, { ids: ['b', 'a', 'c'] }]);
        expect(stored()).toEqual(['b', 'a', 'c']);
        expect(lastToast().message).toBe('Refused.');
    });
});
