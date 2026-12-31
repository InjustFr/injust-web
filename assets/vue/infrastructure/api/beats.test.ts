import { expect, test, vi } from 'vitest';

const api = vi.hoisted(() => ({ load: vi.fn(), refreshAll: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock('../useApi.ts', () => ({ useApi: () => api }));

import * as beats from './beats.ts';

test.each<[keyof typeof beats, unknown[], keyof typeof api, unknown[]]>([
    ['loadBeats', ['target'], 'load', ['/api/admin/beats', 'target']],
    ['createBeat', [{ title: 'a' }], 'post', ['/api/admin/beats', { title: 'a' }]],
    ['updateBeat', ['b1', { title: 'a' }], 'put', ['/api/admin/beats/b1', { title: 'a' }]],
    ['deleteBeat', ['b1'], 'del', ['/api/admin/beats/b1']],
    ['orderBeats', [['b2', 'b1']], 'put', ['/api/admin/beats/order', { ids: ['b2', 'b1'] }]],
    ['uploadCover', ['b1', 'body'], 'post', ['/api/admin/beats/b1/cover', 'body']],
    ['deleteCover', ['b1'], 'del', ['/api/admin/beats/b1/cover']],
    ['deleteFile', ['b1', 'preview'], 'del', ['/api/admin/beats/b1/preview']],
    ['deleteFile', ['b1', 'stems'], 'del', ['/api/admin/beats/b1/files/stems']],
    ['createTier', [{ price: 1 }], 'post', ['/api/admin/beats/tiers', { price: 1 }]],
    ['updateTier', ['t1', { price: 1 }], 'put', ['/api/admin/beats/tiers/t1', { price: 1 }]],
    ['deleteTier', ['t1'], 'del', ['/api/admin/beats/tiers/t1']],
    ['orderTiers', [['t2', 't1']], 'put', ['/api/admin/beats/tiers/order', { ids: ['t2', 't1'] }]],
    ['savePage', [{ intro: 'i' }], 'put', ['/api/admin/beats/page', { intro: 'i' }]],
])('%s %j', (name, args, method, expected) => {
    api[method].mockReset();
    (beats[name] as (...args: unknown[]) => unknown)(...args);
    expect(api[method]).toHaveBeenCalledExactlyOnceWith(...expected);
});

test('builds the upload url of a slot', () => {
    expect(beats.fileUrl('b1', 'preview')).toBe('/api/admin/beats/b1/preview');
    expect(beats.fileUrl('b1', 'wav')).toBe('/api/admin/beats/b1/files/wav');
});

test('reads the followed answers again with the transport function itself', () => {
    expect(beats.refreshAll).toBe(api.refreshAll);
});
