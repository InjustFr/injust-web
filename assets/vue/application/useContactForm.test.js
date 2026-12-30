import { afterEach, describe, expect, it, vi } from 'vitest';
import { useContactForm } from './useContactForm.js';

const answer = (status, body) => vi.stubGlobal('fetch', vi.fn(async () => new Response(typeof body === 'string' || body === null ? body : JSON.stringify(body), { status })));
const sentBody = () => JSON.parse(fetch.mock.calls[0][1].body);
const refused = { violations: [{ propertyPath: 'email', title: 'Bad email.' }] };
const downCases = [
    ['a 502 page', () => answer(502, '<html></html>')],
    ['no connection', () => vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))],
];

const labels = { invalid: 'Check.', tooMany: 'Too many.', error: 'Failed.' };

function filled() {
    const contact = useContactForm({ endpoint: '/api/contact', locale: 'fr', topic: 'general', offer: null, labels });
    Object.assign(contact.form, { name: 'Joe', email: 'joe@punk.test', body: 'I want to play loud.' });
    return contact;
}

afterEach(() => vi.unstubAllGlobals());

describe('useContactForm', () => {
    it('sends nothing while a field is wrong', async () => {
        answer(201, {});
        const { form, errors, message, submit } = filled();
        form.name = '';
        await submit();
        expect([errors.value, message.value]).toEqual([{ name: 'required' }, 'Check.']);
        expect(fetch).not.toHaveBeenCalled();
    });

    it('is sent even when the answer has no readable body', async () => {
        answer(201, '');
        const { sent, sending, submit } = filled();
        await submit();
        expect([sent.value, sending.value]).toEqual([true, false]);
        expect(sentBody().name).toBe('Joe');
        expect(fetch.mock.calls[0][1].headers['Accept-Language']).toBe('fr');
    });

    it('shows a refused field and the rate limit', async () => {
        const { errors, message, sent, submit } = filled();
        answer(422, refused);
        await submit();
        expect([errors.value, message.value, sent.value]).toEqual([{ email: 'Bad email.' }, 'Check.', false]);
        answer(429, {});
        await submit();
        expect([errors.value, message.value]).toEqual([{}, 'Too many.']);
    });

    it.each(downCases)('keeps what was typed after %s', async (name, down) => {
        down();
        const { form, message, sending, sent, submit } = filled();
        await submit();
        expect([message.value, form.name, sending.value, sent.value]).toEqual(['Failed.', 'Joe', false, false]);
    });
});
