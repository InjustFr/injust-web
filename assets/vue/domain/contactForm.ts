import { EMAIL, failure, length } from './siteForms.ts';
import type { FailureLabels } from './siteForms.ts';

export { failure };

export type ContactTopic = 'general' | 'lessons' | 'production' | 'beats';
export type ContactFields = { name: string; email: string; topic: string; offer: string | null; body: string; website: string };

export const LIMITS = { name: 100, email: 180, bodyMin: 10, bodyMax: 5000 };

export function contactPayload(form: ContactFields) {
    return {
        name: form.name.trim(),
        email: form.email.trim(),
        topic: form.topic,
        offerRef: form.offer || null,
        body: form.body.trim(),
        website: form.website,
    };
}

function nameError(name: string) {
    if (name === '') return 'required';
    return length(name) > LIMITS.name ? 'tooLong' : null;
}

function emailError(email: string) {
    if (email === '') return 'required';
    if (length(email) > LIMITS.email) return 'tooLong';
    return EMAIL.test(email) ? null : 'invalid';
}

function bodyError(body: string) {
    if (length(body) < LIMITS.bodyMin) return 'tooShort';
    return length(body) > LIMITS.bodyMax ? 'tooLong' : null;
}

export function validate(payload: { name: string; email: string; body: string }): Record<string, string> {
    const errors = { name: nameError(payload.name), email: emailError(payload.email), body: bodyError(payload.body) };

    return Object.fromEntries(Object.entries(errors).flatMap(([field, error]) => (error === null ? [] : [[field, error]])));
}

export type ContactOffer = { id: string; label: string };

export type ContactFormProps = {
    endpoint: string;
    locale: string;
    topic: ContactTopic;
    offer: ContactOffer | null;
    topics: { value: ContactTopic; label: string }[];
    labels: FailureLabels
        & Record<'name' | 'email' | 'topic' | 'offer' | 'removeOffer' | 'body' | 'website' | 'required' | 'send' | 'sending' | 'sentTitle' | 'sentBody', string>
        & { errors: Record<'name' | 'email' | 'body', Record<string, string>> };
};
