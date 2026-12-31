import type { Cents } from '../../domain/cents.ts';

const PARIS = 'Europe/Paris';

const formatDate = (value: string, locale: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options).format(new Date(value));

export const parisDate = (iso: string, locale: string) => formatDate(iso, locale, { dateStyle: 'long', timeZone: PARIS });

export const parisTime = (iso: string, locale: string) => formatDate(iso, locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: PARIS });

export const calendarDay = (day: string, locale: string) => formatDate(`${day}T00:00:00Z`, locale, { dateStyle: 'long', timeZone: 'UTC' });

export function money(cents: Cents, locale: string) {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(cents / 100);
}
