import { intlLocale } from './locale.ts';
import type { Cents } from '../domain/cents.ts';

export const formatMoney = (cents: Cents) => new Intl.NumberFormat(intlLocale(), { style: 'currency', currency: 'EUR' }).format(cents / 100);
