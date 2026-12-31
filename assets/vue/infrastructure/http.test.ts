import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, request } from './http.ts';

const answer = (status: number, body: string | null) => vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { status })));
const failed = () => request('GET', '/api/x').catch((error) => error);

afterEach(() => vi.unstubAllGlobals());

describe('request', () => {
    it('sends json and gives the payload, null without content', async () => {
        answer(200, '{"id":1}');
        expect((await request('PUT', '/api/x', { a: 1 }, { 'X-Refresh': '[]' })).payload).toEqual({ id: 1 });
        expect(fetch).toHaveBeenCalledWith('/api/x', {
            method: 'PUT',
            credentials: 'same-origin',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Refresh': '[]' },
            body: '{"a":1}',
        });
        answer(204, null);
        expect((await request('DELETE', '/api/x')).payload).toBeNull();
    });

    it('carries the status, the violations and the text of the server', async () => {
        answer(422, JSON.stringify({ title: 'Invalid', detail: 'Refused.', violations: [{ propertyPath: 'name', title: 'Too long' }, { propertyPath: 'url', message: 'Not a URL' }] }));
        const error = await failed();
        expect(error).toBeInstanceOf(ApiError);
        expect([error.message, error.status, error.violations.length]).toEqual(['Refused.', 422, 2]);
        expect(error.fieldErrors).toEqual({ name: 'Too long', url: 'Not a URL' });
        answer(413, '{"title":"Too large"}');
        expect((await failed()).message).toBe('Too large');
    });

    it('has an empty text when the server gave none, and never navigates', async () => {
        const assign = vi.fn();
        vi.stubGlobal('window', { addEventListener: () => {}, location: { assign } });
        answer(502, '<html></html>');
        expect(await failed()).toMatchObject({ message: '', status: 502 });
        answer(401, '{}');
        expect(await failed()).toMatchObject({ status: 401 });
        expect(assign).not.toHaveBeenCalled();
    });

    it.each([['an HTML page', '<html></html>'], ['half a document', '{"id":'], ['nothing', '']])('fails on a success holding %s', async (name, body) => {
        for (const status of [200, 201]) {
            answer(status, body);
            const error = await failed();
            expect(error).toBeInstanceOf(ApiError);
            expect([error.message, error.status]).toEqual(['', status]);
        }
    });

    it('fails when the connection drops while the body is read', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => new Response(new ReadableStream({ start: (stream) => stream.error(new TypeError('terminated')) }))));
        expect(await failed()).toBeInstanceOf(ApiError);
    });

    it('turns an unreachable server into an error of status 0', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
        const error = await failed();
        expect(error).toBeInstanceOf(ApiError);
        expect([error.message, error.status]).toEqual(['', 0]);
    });
});
