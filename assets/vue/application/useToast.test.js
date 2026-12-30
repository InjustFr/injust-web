import { expect, it, vi } from 'vitest';
vi.hoisted(() => {
    globalThis.document = { body: { dataset: {} }, getElementById: () => null, createElement: () => ({}) };
});

import { i18n } from '../i18n/index.js';
import { ApiError } from '../infrastructure/http.js';
import { useToast } from './useToast.js';

const shown = async (error) => {
    const toast = useToast();
    await toast.attempt(() => Promise.reject(error));
    return toast.toasts.at(-1).message;
};

it('shows the text of the error, else the common one in the language of the admin', async () => {
    expect(await shown(new ApiError('Refused.', 422))).toBe('Refused.');
    for (const status of [502, 0]) {
        const locale = i18n.global.locale;
        for (const language of ['en', 'fr']) {
            if (typeof locale === 'string') i18n.global.locale = language;
            else locale.value = language;
            expect(await shown(new ApiError('', status))).toBe(i18n.global.t('common.error'));
        }
    }
});
