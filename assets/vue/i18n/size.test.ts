import { afterEach, expect, it, vi } from 'vitest';
import { formatSize } from './size.ts';

const inLocale = (locale: string) => vi.stubGlobal('document', { body: { dataset: { locale } } });

afterEach(() => vi.unstubAllGlobals());

it('formats a size with the unit that fits', () => {
    inLocale('en');
    expect([0, 512, 1024, 1536, 5 * 1024 * 1024, 20971520 + 104858, 2147483648].map(formatSize))
        .toEqual(['0 B', '512 B', '1 KB', '1.5 KB', '5 MB', '20.1 MB', '2 GB']);
});

it('uses the French units on a French page', () => {
    inLocale('fr');
    expect([512, 1536, 20971520, 2147483648].map(formatSize)).toEqual(['512 o', '1,5 Ko', '20 Mo', '2 Go']);
});
