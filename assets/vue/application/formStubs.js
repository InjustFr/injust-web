import { vi } from 'vitest';

export const answer = (status, body) => vi.stubGlobal('fetch', vi.fn(async () => new Response(typeof body === 'string' || body === null ? body : JSON.stringify(body), { status })));
export const sentBody = () => JSON.parse(fetch.mock.calls[0][1].body);
export const refused = { violations: [{ propertyPath: 'email', title: 'Bad email.' }] };
export const downCases = [
    ['a 502 page', () => answer(502, '<html></html>')],
    ['no connection', () => vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))],
];
