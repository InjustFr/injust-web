import { describe, expect, it } from 'vitest';
import { useBeatFilters } from './useBeatFilters.ts';

const rows = [
    { id: 'a', title: 'B', bpm: 90, key: 'am', tags: ['punk'] },
    { id: 'b', title: 'A', bpm: 140, key: 'em', tags: [] },
];
const ids = (shown: { value: { id: string }[] }) => shown.value.map((row) => row.id);

describe('useBeatFilters', () => {
    it('applies the filters of the page on arrival, and a reset keeps the sort', () => {
        const { shown, sortBy, ariaSort, reset, toggleTag, chosenTags, key, min, max } = useBeatFilters(rows, { tags: ['punk'], key: 'am', min: 80, max: null });
        expect(ids(shown)).toEqual(['a']);
        sortBy('title');
        reset();
        expect([chosenTags.value, key.value, min.value, max.value]).toEqual([[], '', '', '']);
        expect([ids(shown), ariaSort('title'), ariaSort('bpm')]).toEqual([['b', 'a'], 'ascending', 'none']);
        toggleTag('punk');
        expect(ids(shown)).toEqual(['a']);
        toggleTag('punk');
        expect(ids(shown)).toEqual(['b', 'a']);
    });
});
