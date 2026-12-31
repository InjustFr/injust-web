import { afterEach, describe, expect, it, vi } from 'vitest';
import { sessionOver, signedOut } from './adminRequest.ts';

afterEach(() => vi.unstubAllGlobals());

describe('a session that is over', () => {
    it('is forgotten once the page is left, so a page restored by Back asks again', () => {
        const page = Object.assign(new EventTarget(), { location: { assign: vi.fn() } });
        vi.stubGlobal('window', page);
        signedOut({ status: 401 });
        expect(sessionOver()).toBe(true);
        page.dispatchEvent(new Event('pagehide'));
        expect(sessionOver()).toBe(false);
    });
});
