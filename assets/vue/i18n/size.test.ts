import { afterEach, expect, it, vi } from 'vitest';
import { formatSize } from './size.ts';

const inLocale = (locale: string) => vi.stubGlobal('document', { body: { dataset: { locale } } });

afterEach(() => vi.unstubAllGlobals());

it('formats a size with the unit that fits', () => {
    inLocale('en');
    expect([0, 512, 1024, 1536, 5 * 1024 * 1024, 20971520 + 104858, 2147483648].map(formatSize))
        .toEqual(['0 B', '512 B', '1 KB', '1.5 KB', '5 MB', '20.1 MB', '2 GB']);
});

it('follows the language of the page', () => {
    inLocale('fr');
    expect(formatSize(1536)).toBe('1,5 KB');
});
