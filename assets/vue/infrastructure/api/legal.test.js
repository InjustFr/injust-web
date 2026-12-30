import { expect, test, vi } from 'vitest';

const api = vi.hoisted(() => ({ load: vi.fn(), put: vi.fn() }));
vi.mock('../useApi.js', () => ({ useApi: () => api }));

import * as legal from './legal.js';

test.each([
    ['loadLegal', ['target'], 'load', ['/api/admin/legal', 'target']],
    ['saveLegal', ['privacy', { fr: 'a', en: 'b' }], 'put', ['/api/admin/legal/privacy', { body: { fr: 'a', en: 'b' } }]],
])('%s %j', (name, args, method, expected) => {
    api[method].mockReset();
    legal[name](...args);
    expect(api[method]).toHaveBeenCalledExactlyOnceWith(...expected);
});
