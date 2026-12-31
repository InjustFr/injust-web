import { afterEach, expect, it, vi } from 'vitest';
import { formatDay } from './day.ts';

const inLocale = (locale: string) => vi.stubGlobal('document', { body: { dataset: { locale } } });

afterEach(() => vi.unstubAllGlobals());

it('formats a day in the language of the page', () => {
    inLocale('en');
    expect(formatDay('2026-11-10T08:00:00+00:00')).toBe('10 Nov 2026');
    inLocale('fr');
    expect(formatDay('2026-11-10T08:00:00+00:00')).toBe('10 nov. 2026');
});
