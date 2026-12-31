const PARIS = 'Europe/Paris';

const formatDate = (value, locale, options) => new Intl.DateTimeFormat(locale, options).format(new Date(value));

export const parisDate = (iso, locale) => formatDate(iso, locale, { dateStyle: 'long', timeZone: PARIS });

export const parisTime = (iso, locale) => formatDate(iso, locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: PARIS });

export const calendarDay = (day, locale) => formatDate(`${day}T00:00:00Z`, locale, { dateStyle: 'long', timeZone: 'UTC' });

export function money(cents, locale) {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(cents / 100);
}
