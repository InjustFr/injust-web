import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';

let respond;
let assign;
let useAdminShell;
let toasts;

const flush = () => new Promise((resolve) => setTimeout(resolve));
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

async function shell() {
    const state = effectScope().run(() => useAdminShell());
    await flush();
    return state;
}

beforeEach(async () => {
    vi.resetModules();
    assign = vi.fn();
    vi.stubGlobal('window', { location: { assign } });
    vi.stubGlobal('document', {
        body: { dataset: {} },
        getElementById: (id) => (id === 'app-session' ? { textContent: '{"email":"a@injust.test","logoutToken":"t"}' } : null),
    });
    vi.stubGlobal('fetch', vi.fn(() => respond()));
    ({ useAdminShell } = await import('./useAdminShell.js'));
    toasts = (await import('./useToast.js')).useToast().toasts;
});

afterEach(() => vi.unstubAllGlobals());

describe('the admin shell', () => {
    it('gives the session and the open messages', async () => {
        respond = () => Promise.resolve(json([{ id: '1' }]));
        const { session, open } = await shell();
        expect([session, open.value]).toEqual([{ email: 'a@injust.test', logoutToken: 't' }, [{ id: '1' }]]);
    });

    it.each([
        ['a server error', () => Promise.resolve(json({}, 500))],
        ['no network', () => Promise.reject(new TypeError('offline'))],
    ])('stays silent and empty on %s', async (name, failure) => {
        respond = failure;
        const { open } = await shell();
        expect([open.value, toasts.length, assign.mock.calls.length]).toEqual([[], 0, 0]);
    });

    it('still goes to the login on a 401', async () => {
        respond = () => Promise.resolve(json({}, 401));
        await shell();
        expect(assign).toHaveBeenCalledExactlyOnceWith('/login');
    });
});
