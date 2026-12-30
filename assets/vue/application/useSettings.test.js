import { expect, test, vi } from 'vitest';

const settings = vi.hoisted(() => ({ loadSettings: vi.fn(), saveSections: vi.fn(), saveCheckout: vi.fn(), saveIdentity: vi.fn(), saveGeneral: vi.fn(), uploadImage: vi.fn(), deleteImage: vi.fn() }));
vi.mock('../infrastructure/api/settings.js', () => settings);

import { useSettings } from './useSettings.js';

test('sends the three sections with only the switched one changed', () => {
    useSettings().switchSection({ lessons: true, production: false, beats: false }, 'beats', true);

    expect(settings.saveSections).toHaveBeenCalledExactlyOnceWith({ lessons: true, production: false, beats: true });
});
