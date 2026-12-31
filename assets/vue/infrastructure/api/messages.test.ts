import { expect, test, vi } from 'vitest';

const api = vi.hoisted(() => ({ load: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock('../useApi.ts', () => ({ useApi: () => api }));

import * as messages from './messages.ts';

test.each<[keyof typeof messages, unknown[], keyof typeof api, unknown[]]>([
    ['loadMessages', ['target'], 'load', ['/api/admin/messages?status=all', 'target']],
    ['loadOpenMessages', ['target'], 'load', ['/api/admin/messages', 'target']],
    ['setHandled', ['1', true], 'put', ['/api/admin/messages/1/handled', { handled: true }]],
    ['deleteMessage', ['1'], 'del', ['/api/admin/messages/1']],
])('%s %j', (name, args, method, expected) => {
    api[method].mockReset();
    (messages[name] as (...args: unknown[]) => unknown)(...args);
    expect(api[method]).toHaveBeenCalledExactlyOnceWith(...expected);
});
