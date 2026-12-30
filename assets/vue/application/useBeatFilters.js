import { computed, ref } from 'vue';
import { filterBeats, nextSort, sortBeats } from '../domain/beatTable.js';

export function useBeatFilters(rows, filter) {
    const chosenTags = ref([...filter.tags]);
    const key = ref(filter.key);
    const min = ref(filter.min ?? '');
    const max = ref(filter.max ?? '');
    const sort = ref({ by: 'position', direction: 'ascending' });
    const shown = computed(() => sortBeats(filterBeats(rows, { tags: chosenTags.value, key: key.value, min: min.value, max: max.value }), sort.value));

    function toggleTag(tag) {
        chosenTags.value = chosenTags.value.includes(tag) ? chosenTags.value.filter((chosen) => chosen !== tag) : [...chosenTags.value, tag];
    }

    function reset() {
        chosenTags.value = [];
        key.value = '';
        min.value = '';
        max.value = '';
    }

    function sortBy(by) {
        sort.value = nextSort(sort.value, by);
    }

    const ariaSort = (by) => (sort.value.by === by ? sort.value.direction : 'none');

    return { chosenTags, key, min, max, shown, toggleTag, reset, sortBy, ariaSort };
}
