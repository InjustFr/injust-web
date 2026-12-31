import { computed, ref } from 'vue';
import { filterBeats, nextSort, sortBeats } from '../domain/beatTable.ts';
import type { BeatFilter, FilterableBeat, SortableBeat, Sort } from '../domain/beatTable.ts';

export function useBeatFilters<T extends FilterableBeat & SortableBeat>(rows: T[], filter: BeatFilter) {
    const chosenTags = ref([...filter.tags]);
    const key = ref(filter.key);
    const min = ref(filter.min ?? '');
    const max = ref(filter.max ?? '');
    const sort = ref<Sort>({ by: 'position', direction: 'ascending' });
    const shown = computed(() => sortBeats(filterBeats(rows, { tags: chosenTags.value, key: key.value, min: min.value, max: max.value }), sort.value));

    function toggleTag(tag: string) {
        chosenTags.value = chosenTags.value.includes(tag) ? chosenTags.value.filter((chosen) => chosen !== tag) : [...chosenTags.value, tag];
    }

    function reset() {
        chosenTags.value = [];
        key.value = '';
        min.value = '';
        max.value = '';
    }

    function sortBy(by: string) {
        sort.value = nextSort(sort.value, by);
    }

    const ariaSort = (by: string) => (sort.value.by === by ? sort.value.direction : 'none');

    return { chosenTags, key, min, max, shown, toggleTag, reset, sortBy, ariaSort };
}
