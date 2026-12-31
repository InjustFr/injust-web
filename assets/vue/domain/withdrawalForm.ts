import { EMAIL, failure, length } from './siteForms.ts';
import type { FailureLabels, FormFailure } from './siteForms.ts';
import type { Cents } from './cents.ts';
import type { ProductType } from './checkoutForm.ts';

export { failure };

export type WithdrawalFields = { reference: string; email: string; name: string; reason: string };
export type WithdrawalStep = 'form' | 'confirm' | 'done';
export type WithdrawalPreview = { reference: string; productType: ProductType; productLabel: string; amountCents: Cents; paidAt: string; lastDay: string };
export type WithdrawalReceipt = { reference: string; receivedAt: string; acknowledged: boolean };

export const LIMITS = { reference: 20, email: 180, name: 100, reason: 2000 };

const NEXT: Record<WithdrawalStep, WithdrawalStep> = { form: 'confirm', confirm: 'done', done: 'done' };

const optional = (text: string) => text.trim() || null;

export function previewPayload(form: Pick<WithdrawalFields, 'reference' | 'email'>) {
    return { reference: form.reference.trim().toUpperCase(), email: form.email.trim() };
}

export function withdrawalPayload(form: WithdrawalFields, locale: string) {
    return { ...previewPayload(form), name: optional(form.name), reason: optional(form.reason), locale };
}

function referenceError(reference: string) {
    if (reference === '') return 'required';
    return length(reference) > LIMITS.reference ? 'tooLong' : null;
}

function emailError(email: string) {
    if (email === '') return 'required';
    if (length(email) > LIMITS.email) return 'tooLong';
    return EMAIL.test(email) ? null : 'invalid';
}

const tooLong = (text: string, max: number) => (length(text.trim()) > max ? 'tooLong' : null);

export function validate(form: WithdrawalFields): Record<string, string> {
    const { reference, email } = previewPayload(form);
    const errors = {
        reference: referenceError(reference),
        email: emailError(email),
        name: tooLong(form.name, LIMITS.name),
        reason: tooLong(form.reason, LIMITS.reason),
    };

    return Object.fromEntries(Object.entries(errors).flatMap(([field, error]) => (error === null ? [] : [[field, error]])));
}

export function settle<T>(step: WithdrawalStep, { body, error }: { body?: T; error?: unknown }, labels: FailureLabels) {
    if (!error && body) {
        return { step: NEXT[step], data: body, fields: {}, message: '' };
    }
    const { fields, message } = failure((error ?? {}) as FormFailure, labels);

    return { step: Object.keys(fields).length > 0 ? 'form' : step, data: null, fields, message };
}

export function fill(template: string, values: Record<string, string | undefined>) {
    return template.replace(/\{(\w+)\}/g, (placeholder, key: string) => values[key] ?? placeholder);
}

export type WithdrawalFormProps = {
    previewEndpoint: string;
    endpoint: string;
    locale: string;
    labels: FailureLabels
        & Record<'reference' | 'referenceHint' | 'email' | 'emailHint' | 'name' | 'reason' | 'reasonHint' | 'optional' | 'required' | 'next' | 'checking', string>
        & Record<'confirmTitle' | 'order' | 'product' | 'amount' | 'paidOn' | 'lastDay' | 'what' | 'confirm' | 'confirming' | 'back', string>
        & Record<'doneTitle' | 'doneReference' | 'received' | 'acknowledged' | 'pending', string>
        & { consequences: string[]; errors: Record<keyof WithdrawalFields, Record<string, string>> };
};
