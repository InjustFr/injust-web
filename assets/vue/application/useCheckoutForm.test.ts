import { afterEach, describe, expect, it, vi } from 'vitest';
import { answer, downCases, refused, sentBody } from './formStubs.ts';
import { useCheckoutForm } from './useCheckoutForm.ts';
import type { CheckoutProduct } from '../domain/checkoutForm.ts';

const labels = { invalid: 'Check.', tooMany: 'Too many.', error: 'Failed.', emailInvalid: 'No.' };
const product = { productType: 'lesson', productId: 'p1', locale: 'fr', cgvVersion: 1 } as CheckoutProduct;

function filled() {
    const checkout = useCheckoutForm({ endpoint: '/api/checkout', product, labels });
    checkout.form.email = 'joe@punk.test';
    checkout.form.consents = ['terms', 'early-start', 'pro-rata'];
    return checkout;
}

afterEach(() => vi.unstubAllGlobals());

describe('useCheckoutForm', () => {
    it('sends nothing until the email is valid and every consent ticked', async () => {
        answer(201, {});
        const { form, submit, checkEmail, emailError, complete } = filled();
        form.email = 'joe';
        checkEmail();
        expect([emailError.value, complete.value, await submit()]).toEqual(['No.', false, null]);
        expect(fetch).not.toHaveBeenCalled();
    });

    it('gives the payment page and never orders twice', async () => {
        answer(201, { url: 'https://pay.test' });
        const { submit, sending } = filled();
        const first = submit();
        expect(await submit()).toBeNull();
        expect(await first).toBe('https://pay.test');
        expect(await submit()).toBeNull();
        expect(sending.value).toBe(true);
        expect(fetch).toHaveBeenCalledOnce();
        expect(sentBody().email).toBe('joe@punk.test');
        expect([vi.mocked(fetch).mock.calls[0]?.[0], new Headers(vi.mocked(fetch).mock.calls[0]?.[1]?.headers).get('Accept-Language')]).toEqual(['/api/checkout', 'fr']);
    });

    it('shows a refused email, and the rate limit', async () => {
        const { submit, emailError, message, sending } = filled();
        answer(422, refused);
        expect(await submit()).toBe('');
        expect([emailError.value, message.value, sending.value]).toEqual(['Bad email.', 'Check.', false]);
        answer(429, {});
        await submit();
        expect(message.value).toBe('Too many.');
    });

    it.each([['an empty address', { url: '' }], ['no address', {}], ['an address that is not text', { url: 7 }], ['an unreadable body', '<html>']])('can order again after a success with %s', async (name, body) => {
        const { submit, message, sending } = filled();
        answer(201, body);
        expect(await submit()).toBe('');
        expect([message.value, sending.value]).toEqual(['Failed.', false]);
        answer(201, { url: 'u' });
        expect(await submit()).toBe('u');
    });

    it.each(downCases)('can order again after %s', async (name, down) => {
        const { form, submit, message } = filled();
        down();
        await submit();
        expect([message.value, form.email]).toEqual(['Failed.', 'joe@punk.test']);
        answer(201, { url: 'u' });
        expect(await submit()).toBe('u');
    });
});
