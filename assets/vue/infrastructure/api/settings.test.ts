import { expect, test, vi } from 'vitest';

const api = vi.hoisted(() => ({ load: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock('../useApi.ts', () => ({ useApi: () => api }));

import * as settings from './settings.ts';

test.each<[keyof typeof settings, unknown[], keyof typeof api, unknown[]]>([
    ['loadSettings', ['target'], 'load', ['/api/admin/settings', 'target']],
    ['saveSections', [{ beats: true }], 'put', ['/api/admin/settings/sections', { beats: true }]],
    ['saveCheckout', [true], 'put', ['/api/admin/settings/checkout', { enabled: true }]],
    ['saveIdentity', [{ name: 'n' }], 'put', ['/api/admin/settings/legal-identity', { name: 'n' }]],
    ['saveGeneral', [{ contactEmail: 'e' }], 'put', ['/api/admin/settings/general', { contactEmail: 'e' }]],
    ['uploadImage', ['logo', 'body'], 'post', ['/api/admin/settings/images/logo', 'body']],
    ['deleteImage', ['hero'], 'del', ['/api/admin/settings/images/hero']],
])('%s %j', (name, args, method, expected) => {
    api[method].mockReset();
    (settings[name] as (...args: unknown[]) => unknown)(...args);
    expect(api[method]).toHaveBeenCalledExactlyOnceWith(...expected);
});
