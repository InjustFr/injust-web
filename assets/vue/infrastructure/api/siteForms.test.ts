import { afterEach, describe, expect, it, vi } from 'vitest';
import { postForm } from './siteForms.ts';

afterEach(() => vi.unstubAllGlobals());

describe('postForm', () => {
    it('posts json in the language of the page and gives the body', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => new Response('{"url":"x"}', { status: 201 })));

        expect(await postForm('/api/checkout', { a: 1 }, 'fr')).toEqual({ url: 'x' });
        expect(fetch).toHaveBeenCalledExactlyOnceWith('/api/checkout', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'Accept-Language': 'fr' },
            body: '{"a":1}',
        });
    });
});
