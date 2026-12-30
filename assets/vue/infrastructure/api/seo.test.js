import { expect, test, vi } from 'vitest';

const api = vi.hoisted(() => ({ load: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock('../useApi.js', () => ({ useApi: () => api }));

import * as seo from './seo.js';

test.each([
    ['loadSeo', ['target'], 'load', ['/api/admin/seo', 'target']],
    ['saveSeo', ['lessons', { title: 't' }], 'put', ['/api/admin/seo/lessons', { title: 't' }]],
    ['uploadShareImage', ['lessons', 'body'], 'post', ['/api/admin/seo/lessons/image', 'body']],
    ['deleteShareImage', ['lessons'], 'del', ['/api/admin/seo/lessons/image']],
])('%s %j', (name, args, method, expected) => {
    api[method].mockReset();
    seo[name](...args);
    expect(api[method]).toHaveBeenCalledExactlyOnceWith(...expected);
});
