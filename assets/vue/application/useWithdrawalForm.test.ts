import { afterEach, describe, expect, it, vi } from 'vitest';
import { answer, downCases, refused } from './formStubs.ts';
import { useWithdrawalForm } from './useWithdrawalForm.ts';

const labels = { invalid: 'Check.', tooMany: 'Too many.', error: 'Failed.' };

function filled() {
    const withdrawal = useWithdrawalForm({ previewEndpoint: '/preview', endpoint: '/withdraw', locale: 'fr', labels });
    Object.assign(withdrawal.form, { reference: 'inj-1', email: 'joe@punk.test' });
    return withdrawal;
}

afterEach(() => vi.unstubAllGlobals());

describe('useWithdrawalForm', () => {
    it('sends nothing while a field is wrong', async () => {
        answer(200, {});
        const { form, errors, message, check } = filled();
        form.email = '';
        await check();
        expect([errors.value, message.value]).toEqual([{ email: 'required' }, 'Check.']);
        expect(fetch).not.toHaveBeenCalled();
    });

    it('goes from the form to the confirmation, then to the receipt, in the language of the page', async () => {
        const { step, preview, receipt, check, confirm } = filled();
        answer(200, { reference: 'INJ-1' });
        await check();
        expect([step.value, preview.value, vi.mocked(fetch).mock.calls[0]?.[0]]).toEqual(['confirm', { reference: 'INJ-1' }, '/preview']);
        expect(new Headers(vi.mocked(fetch).mock.calls[0]?.[1]?.headers).get('Accept-Language')).toBe('fr');
        answer(201, { receivedAt: 'x' });
        await confirm();
        expect([step.value, receipt.value, vi.mocked(fetch).mock.calls[0]?.[0]]).toEqual(['done', { receivedAt: 'x' }, '/withdraw']);
        expect(new Headers(vi.mocked(fetch).mock.calls[0]?.[1]?.headers).get('Accept-Language')).toBe('fr');
    });

    it('brings the form back for a field refused at the confirmation, and goes back on demand', async () => {
        const { form, step, errors, message, check, confirm, back } = filled();
        answer(200, {});
        await check();
        answer(429, {});
        await confirm();
        expect([step.value, message.value]).toEqual(['confirm', 'Too many.']);
        back();
        expect([step.value, message.value]).toEqual(['form', '']);
        await check();
        answer(429, {});
        answer(422, refused);
        step.value = 'confirm';
        await confirm();
        expect([step.value, errors.value, message.value, form.reference]).toEqual(['form', { email: 'Bad email.' }, 'Check.', 'inj-1']);
    });

    it('does not move on without a body', async () => {
        const { step, receipt, message, check, confirm } = filled();
        answer(200, '');
        await check();
        expect([step.value, message.value]).toEqual(['form', 'Failed.']);
        answer(200, {});
        await check();
        answer(201, '');
        await confirm();
        expect([step.value, message.value, receipt.value]).toEqual(['confirm', 'Failed.', null]);
    });

    it.each(downCases)('keeps what was typed after %s and can be sent again', async (name, down) => {
        const { form, step, message, sending, check } = filled();
        down();
        await check();
        expect([step.value, message.value, form.reference, sending.value]).toEqual(['form', 'Failed.', 'inj-1', false]);
        answer(200, {});
        await check();
        expect(step.value).toBe('confirm');
    });
});
