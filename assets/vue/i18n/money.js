import { intlLocale } from './locale.js';

export const formatMoney = (cents) => new Intl.NumberFormat(intlLocale(), { style: 'currency', currency: 'EUR' }).format(cents / 100);
