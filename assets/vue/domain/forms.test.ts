import { describe, expect, it } from 'vitest';
import { centsToEuros, eurosToCents, mergeUntouched, moveId, optionalInt, pair, sortByIds, trimmed } from './forms.ts';
import { cents } from './cents.ts';

describe('euros', () => {
    it('parses whole, comma and dot amounts into cents', () => {
        expect(eurosToCents('45')).toBe(4500);
        expect(eurosToCents('45,50')).toBe(4550);
        expect(eurosToCents('45.5')).toBe(4550);
        expect(eurosToCents(' 0,05 ')).toBe(5);
        expect(eurosToCents('0')).toBe(0);
        expect(eurosToCents('19.99')).toBe(1999);
        expect(eurosToCents('1,005')).toBeNull();
    });

    it('refuses anything else', () => {
        expect(eurosToCents('')).toBeNull();
        expect(eurosToCents('abc')).toBeNull();
        expect(eurosToCents('-5')).toBeNull();
        expect(eurosToCents('4 5')).toBeNull();
        expect(eurosToCents('x45')).toBeNull();
        expect(eurosToCents('45x')).toBeNull();
        expect(eurosToCents('4,5,5')).toBeNull();
    });

    it('formats cents as a plain euro string', () => {
        expect(centsToEuros(cents(4500))).toBe('45');
        expect(centsToEuros(cents(4550))).toBe('45.50');
        expect(centsToEuros(cents(5))).toBe('0.05');
        expect(centsToEuros(cents(0))).toBe('0');
        expect(centsToEuros(null)).toBe('');
    });
});


describe('localized pairs', () => {
    it('copies only the two locales', () => {
        expect(pair({ fr: ' a ', en: 'b', extra: 1 } as { fr: string; en: string })).toEqual({ fr: ' a ', en: 'b' });
    });

    it('trims both locales', () => {
        expect(trimmed({ fr: ' a ', en: ' b\n' })).toEqual({ fr: 'a', en: 'b' });
    });
});

describe('optionalInt', () => {
    it('turns blanks into null and keeps numbers', () => {
        expect(optionalInt('')).toBeNull();
        expect(optionalInt(null)).toBeNull();
        expect(optionalInt(' ')).toBeNull();
        expect(optionalInt('0')).toBe(0);
        expect(optionalInt(7)).toBe(7);
        expect(optionalInt('12')).toBe(12);
    });
});

describe('mergeUntouched', () => {
    const saved = () => ({ email: 'a', indexing: false, title: { fr: 'un', en: 'one' } });

    it('takes the new value of every field nobody changed and keeps the others', () => {
        const form = { email: 'typed', indexing: false, title: { fr: 'un', en: 'typed' } };
        mergeUntouched(form, saved(), { email: 'b', indexing: true, title: { fr: 'deux', en: 'two' } });
        expect(form).toEqual({ email: 'typed', indexing: true, title: { fr: 'deux', en: 'typed' } });
    });

    it('keeps a switch changed and not saved', () => {
        const form = { ...saved(), indexing: true };
        mergeUntouched(form, saved(), saved());
        expect(form.indexing).toBe(true);
    });
});

describe('moveId', () => {
    const ids = ['a', 'b', 'c'];

    it('moves an id up or down', () => {
        expect(moveId(ids, 'b', -1)).toEqual(['b', 'a', 'c']);
        expect(moveId(ids, 'b', 1)).toEqual(['a', 'c', 'b']);
    });

    it('stays put at the edges or for an unknown id', () => {
        expect(moveId(ids, 'a', -1)).toEqual(ids);
        expect(moveId(ids, 'c', 1)).toEqual(ids);
        expect(moveId(ids, 'z', 1)).toEqual(ids);
    });

    it('does not mutate its input', () => {
        moveId(ids, 'b', 1);
        expect(ids).toEqual(['a', 'b', 'c']);
    });
});

describe('sortByIds', () => {
    it('follows the ids and leaves unknown entries at the end', () => {
        const items = [{ id: 'new' }, { id: 'a' }, { id: 'b' }];
        sortByIds(items, ['b', 'gone', 'a']);
        expect(items).toEqual([{ id: 'b' }, { id: 'a' }, { id: 'new' }]);
    });
});
