import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatMoney } from './money.ts';
import { cents } from '../domain/cents.ts';

const inLocale = (locale: string) => vi.stubGlobal('document', { body: { dataset: { locale } } });

afterEach(() => vi.unstubAllGlobals());

describe('formatMoney', () => {
    it('formats cents as euros in the language of the page', () => {
        inLocale('fr');
        expect(formatMoney(cents(4500)).replace(/\s/g, ' ')).toBe('45,00 €');
        inLocale('en');
        expect(formatMoney(cents(4500))).toBe('€45.00');
    });
});
