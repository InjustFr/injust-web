import { type Cents, type LocalizedText, cents } from './cents.ts';

const EUROS = /^(\d+)(?:[.,](\d{1,2}))?$/;

export function eurosToCents(value: string | number): Cents | null {
    const match = EUROS.exec(String(value).trim());
    if (!match) return null;
    return cents(Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0')));
}

export function centsToEuros(amount: Cents | null): string {
    if (amount === null) return '';
    const rest = amount % 100;
    return rest === 0 ? String(amount / 100) : `${Math.floor(amount / 100)}.${String(rest).padStart(2, '0')}`;
}

export const normalizeUpc = (value: string | number) => String(value).replace(/[\s-]/g, '');

export const pair = (value: LocalizedText): LocalizedText => ({ fr: value.fr, en: value.en });

export const trimmed = (value: LocalizedText): LocalizedText => ({ fr: value.fr.trim(), en: value.en.trim() });

export const optionalInt = (value: string | number | null | undefined) => (String(value ?? '').trim() === '' ? null : Number(value));

export function mergeUntouched<T extends object>(form: T, previous: T, next: T): void {
    const target = form as Record<string, unknown>;
    const before = previous as Record<string, unknown>;
    for (const [key, value] of Object.entries(next)) {
        if (value !== null && typeof value === 'object') mergeUntouched(target[key] as object, before[key] as object, value as object);
        else if (target[key] === before[key]) target[key] = value;
    }
}

export function moveId<T>(ids: T[], id: T, delta: number): T[] {
    const from = ids.indexOf(id);
    const to = from + delta;
    if (from === -1 || to < 0 || to >= ids.length) return [...ids];
    const next = [...ids];
    next.splice(from, 1);
    next.splice(to, 0, id);
    return next;
}

export function sortByIds(items: { id: string }[], ids: string[]): void {
    const rank = (id: string) => (ids.includes(id) ? ids.indexOf(id) : ids.length);
    items.sort((a, b) => rank(a.id) - rank(b.id));
}
