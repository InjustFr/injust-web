import { vi } from 'vitest';

export const answer = (status: number, body: unknown) => vi.stubGlobal('fetch', vi.fn(async () => new Response(typeof body === 'string' || body === null ? body : JSON.stringify(body), { status })));
export const sentBody = () => JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
export const refused = { violations: [{ propertyPath: 'email', title: 'Bad email.' }] };
export const downCases: [string, () => void][] = [
    ['a 502 page', () => answer(502, '<html></html>')],
    ['a success cut off', () => answer(201, '{"url":')],
    ['no connection', () => vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))],
];
