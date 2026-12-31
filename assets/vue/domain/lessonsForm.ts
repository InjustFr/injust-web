import { centsToEuros, eurosToCents, pair, trimmed } from './forms.ts';
import type { LocalizedText, Price, PricePayload } from './cents.ts';

export type OfferKind = 'single' | 'pack';
export type LessonFormat = 'at-home' | 'at-teacher' | 'online';

export type LessonOffer = {
    id: string;
    title: LocalizedText;
    description: LocalizedText;
    kind: OfferKind;
    sessions: number;
    format: LessonFormat;
    minutes: number;
    price: Price;
    position: number;
};

export type LessonsText = { intro: LocalizedText; faq: LocalizedText };
export type LessonsAdmin = { page: LessonsText; offers: LessonOffer[] };

export type OfferForm = {
    title: LocalizedText;
    description: LocalizedText;
    kind: OfferKind;
    sessions: number | string;
    format: LessonFormat;
    minutes: number | string;
    price: string;
};

export const KINDS: OfferKind[] = ['single', 'pack'];
export const FORMATS: LessonFormat[] = ['at-home', 'at-teacher', 'online'];

export function sessionsFor(kind: OfferKind, sessions: number | string) {
    return kind === 'single' ? 1 : Math.max(2, Number.parseInt(String(sessions), 10) || 0);
}

export function offerForm(offer?: LessonOffer | null): OfferForm {
    if (!offer) {
        return { title: { fr: '', en: '' }, description: { fr: '', en: '' }, kind: 'single', sessions: 1, format: 'at-teacher', minutes: 60, price: '' };
    }
    return {
        title: pair(offer.title),
        description: pair(offer.description),
        kind: offer.kind,
        sessions: offer.sessions,
        format: offer.format,
        minutes: offer.minutes,
        price: centsToEuros(offer.price.cents),
    };
}

export function offerPayload(form: OfferForm) {
    return {
        title: trimmed(form.title),
        description: trimmed(form.description),
        kind: form.kind,
        sessions: sessionsFor(form.kind, form.sessions),
        format: form.format,
        minutes: Number(form.minutes),
        price: { cents: eurosToCents(form.price) } satisfies PricePayload,
    };
}

export const pageForm = (page: LessonsText): LessonsText => ({ intro: pair(page.intro), faq: pair(page.faq) });

export const pagePayload = (form: LessonsText): LessonsText => ({ intro: trimmed(form.intro), faq: trimmed(form.faq) });
