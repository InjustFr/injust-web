import { pair, trimmed } from './forms.ts';
import type { LocalizedText } from './cents.ts';

export type PageKey = 'lessons' | 'production' | 'contact';
export type SeoTexts = { title: LocalizedText; description: LocalizedText };
export type PageSeo = SeoTexts & { key: PageKey; image: string | null };
export type SeoAdmin = { pages: PageSeo[]; home: SeoTexts };

export const PAGE_KEYS: PageKey[] = ['lessons', 'production', 'contact'];

const LIMITS = { title: { warn: 60, max: 70 }, description: { warn: 155, max: 170 } };

export function counter(text: string, field: keyof typeof LIMITS) {
    const { warn, max } = LIMITS[field];
    const length = [...text].length;
    return { length, max, state: length > max ? 'over' : length > warn ? 'long' : 'ok' };
}

export function seoForm(page: SeoTexts): SeoTexts {
    return { title: pair(page.title), description: pair(page.description) };
}

export function seoPayload(form: SeoTexts): SeoTexts {
    return { title: trimmed(form.title), description: trimmed(form.description) };
}

const clip = (text: string, length: number) => [...text].length > length ? `${[...text].slice(0, length).join('')}…` : text;

export function googlePreview({ title, description }: { title: string; description: string }) {
    return { title: clip(title, LIMITS.title.warn), description: clip(description, LIMITS.description.warn) };
}
