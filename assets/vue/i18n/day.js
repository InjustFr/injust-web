import { intlLocale } from './locale.js';

export const formatDay = (iso) => new Intl.DateTimeFormat(intlLocale(), { dateStyle: 'medium' }).format(new Date(iso));
