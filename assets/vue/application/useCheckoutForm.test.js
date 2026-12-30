import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCheckoutForm } from './useCheckoutForm.js';

const answer = (status, body) => vi.stubGlobal('fetch', vi.fn(async () => new Response(typeof body === 'string' || body === null ? body : JSON.stringify(body), { status })));
const sentBody = () => JSON.parse(fetch.mock.calls[0][1].body);
const refused = { violations: [{ propertyPath: 'email', title: 'Bad email.' }] };
const downCases = [
    ['a 502 page', () => answer(502, '<html></html>')],
    ['no connection', () => vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))],
];

const labels = { invalid: 'Check.', tooMany: 'Too many.', error: 'Failed.', emailInvalid: 'No.' };
const product = { productType: 'lesson', productId: 'p1', locale: 'fr', cgvVersion: 1 };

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
    });

    it('shows a refused email, the rate limit and a success without a url', async () => {
        const { submit, emailError, message, sending } = filled();
        answer(422, refused);
        expect(await submit()).toBe('');
        expect([emailError.value, message.value, sending.value]).toEqual(['Bad email.', 'Check.', false]);
        answer(429, {});
        await submit();
        expect(message.value).toBe('Too many.');
        answer(201, {});
        expect(await submit()).toBe('');
        expect(message.value).toBe('Failed.');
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
