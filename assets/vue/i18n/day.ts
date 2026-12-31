import { intlLocale } from './locale.ts';

export const formatDay = (iso: string) => new Intl.DateTimeFormat(intlLocale(), { dateStyle: 'medium' }).format(new Date(iso));
