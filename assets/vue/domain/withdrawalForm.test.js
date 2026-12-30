import { describe, expect, it } from 'vitest';
import { failure, fill, previewPayload, settle, validate, withdrawalPayload } from './withdrawalForm.js';

const refusal = (status, problem) => ({
    status,
    message: problem?.detail ?? '',
    fieldErrors: Object.fromEntries((problem?.violations ?? []).map((violation) => [violation.propertyPath, violation.title])),
});
const labels = { invalid: 'Check the form.', tooMany: 'Too many.', error: 'Failed.' };
const form = { reference: ' inj-ab12cd ', email: ' Joe@Example.test ', name: ' Joe ', reason: ' Changed my mind. ' };

describe('payloads', () => {
    it('looks the order up by its trimmed, upper-cased reference and the trimmed email', () => {
        expect(previewPayload(form)).toEqual({ reference: 'INJ-AB12CD', email: 'Joe@Example.test' });
    });

    it('sends the optional name and reason trimmed, with the page locale', () => {
        expect(withdrawalPayload(form, 'fr')).toEqual({ reference: 'INJ-AB12CD', email: 'Joe@Example.test', name: 'Joe', reason: 'Changed my mind.', locale: 'fr' });
    });

    it('sends null for a blank name or reason', () => {
        expect(withdrawalPayload({ ...form, name: '  ', reason: '' }, 'en')).toMatchObject({ name: null, reason: null });
    });
});

describe('validate', () => {
    it('accepts a complete form', () => {
        expect(validate(form)).toEqual({});
        expect(validate({ ...form, name: '', reason: '' })).toEqual({});
    });

    it('asks for the reference and the email', () => {
        expect(validate({ reference: ' ', email: '', name: '', reason: '' })).toEqual({ reference: 'required', email: 'required' });
    });

    it('checks the email shape and every length limit', () => {
        expect(validate({ ...form, email: 'joe@example' })).toEqual({ email: 'invalid' });
        expect(validate({ ...form, email: 'joe@example.test x' })).toEqual({ email: 'invalid' });
        expect(validate({ ...form, email: 'x y@example.test' })).toEqual({ email: 'invalid' });
        expect(validate({ ...form, email: `${'a'.repeat(171)}@punk.test` })).toEqual({ email: 'tooLong' });
        expect(validate({ ...form, email: `${'a'.repeat(170)}@punk.test` })).toEqual({});
        expect(validate({ ...form, reference: 'X'.repeat(21) })).toEqual({ reference: 'tooLong' });
        expect(validate({ ...form, reference: 'X'.repeat(20) })).toEqual({});
        expect(validate({ ...form, name: 'é'.repeat(101), reason: 'é'.repeat(2001) })).toEqual({ name: 'tooLong', reason: 'tooLong' });
        expect(validate({ ...form, name: ` ${'é'.repeat(100)} `, reason: ` ${'é'.repeat(2000)} ` })).toEqual({});
    });
});

describe('failure', () => {
    it('points at each field the server refused', () => {
        const problem = { violations: [{ propertyPath: 'email', title: 'Bad email.' }, { propertyPath: 'reason', title: 'Too long.' }] };

        expect(failure(refusal(422, problem), labels)).toEqual({ fields: { email: 'Bad email.', reason: 'Too long.' }, message: 'Check the form.' });
    });

    it('shows the rule the server gave, such as the end of the period or no matching order', () => {
        expect(failure(refusal(422, { detail: 'The withdrawal period ended on November 24, 2026.' }), labels)).toEqual({ fields: {}, message: 'The withdrawal period ended on November 24, 2026.' });
    });

    it('falls back on a message per status', () => {
        expect(failure(refusal(422), labels).message).toBe('Check the form.');
        expect(failure(refusal(429), labels).message).toBe('Too many.');
        expect(failure(refusal(429, { detail: 'Wait 10 minutes.' }), labels).message).toBe('Wait 10 minutes.');
        expect(failure(refusal(500), labels).message).toBe('Failed.');
        expect(failure(refusal(0), labels).message).toBe('Failed.');
    });
});

describe('settle', () => {
    const preview = { reference: 'INJ-AB12CD' };

    it('moves from the form to the confirmation, then to the receipt', () => {
        expect(settle('form', { body: preview }, labels)).toEqual({ step: 'confirm', data: preview, fields: {}, message: '' });
        expect(settle('confirm', { body: { receivedAt: 'x' } }, labels)).toEqual({ step: 'done', data: { receivedAt: 'x' }, fields: {}, message: '' });
    });

    it('stays on the step with the message when the server refuses', () => {
        expect(settle('confirm', { error: refusal(422, { detail: 'Period over.' }) }, labels)).toEqual({ step: 'confirm', data: null, fields: {}, message: 'Period over.' });
        expect(settle('form', { error: refusal(429) }, labels)).toEqual({ step: 'form', data: null, fields: {}, message: 'Too many.' });
        expect(settle('confirm', { error: refusal(0) }, labels)).toEqual({ step: 'confirm', data: null, fields: {}, message: 'Failed.' });
    });

    it('goes back to the form when a field must be fixed', () => {
        const problem = { violations: [{ propertyPath: 'name', title: 'Too long.' }] };

        expect(settle('confirm', { error: refusal(422, problem) }, labels)).toEqual({ step: 'form', data: null, fields: { name: 'Too long.' }, message: 'Check the form.' });
    });

    it('never moves on without a body', () => {
        expect(settle('form', { body: null }, labels)).toEqual({ step: 'form', data: null, fields: {}, message: 'Failed.' });
    });
});

describe('fill', () => {
    it('fills a translated sentence', () => {
        expect(fill('Received on {date} at {time}.', { date: 'November 12, 2026', time: '10:30' })).toBe('Received on November 12, 2026 at 10:30.');
        expect(fill('Hello {name}, {name}.', { name: 'Joe' })).toBe('Hello Joe, Joe.');
        expect(fill('Kept {unknown}.', {})).toBe('Kept {unknown}.');
    });
});
