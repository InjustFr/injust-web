import { expect, test, vi } from 'vitest';

const api = vi.hoisted(() => ({ load: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock('../useApi.ts', () => ({ useApi: () => api }));

import * as links from './links.ts';

test.each<[keyof typeof links, unknown[], keyof typeof api, unknown[]]>([
    ['loadLinks', ['target'], 'load', ['/api/admin/links', 'target']],
    ['createLink', [{ url: 'u' }], 'post', ['/api/admin/links', { url: 'u' }]],
    ['updateLink', ['l1', { url: 'u' }], 'put', ['/api/admin/links/l1', { url: 'u' }]],
    ['deleteLink', ['l1'], 'del', ['/api/admin/links/l1']],
    ['orderLinks', [['l2', 'l1']], 'put', ['/api/admin/links/order', { ids: ['l2', 'l1'] }]],
])('%s %j', (name, args, method, expected) => {
    api[method].mockReset();
    (links[name] as (...args: unknown[]) => unknown)(...args);
    expect(api[method]).toHaveBeenCalledExactlyOnceWith(...expected);
});
