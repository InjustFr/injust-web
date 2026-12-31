<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { remaining } from '../../../domain/countdown.ts';
import type { CountdownProps } from '../../../domain/countdown.ts';

const props = defineProps<CountdownProps>();

const now = ref(Date.now());
const left = computed(() => remaining(now.value, props.target));
const units = computed(() => (['days', 'hours', 'minutes', 'seconds'] as const).map((unit) => ({
    unit,
    value: String(left.value[unit]).padStart(2, '0'),
    label: props.labels[unit],
})));

let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
    timer = setInterval(() => {
        now.value = Date.now();
        if (left.value.done) {
            clearInterval(timer);
        }
    }, 1000);
});
onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
    <p v-if="left.done" class="countdown-done">{{ labels.done }}</p>
    <p v-else class="countdown-units" role="timer">
        <span v-for="part in units" :key="part.unit" class="countdown-unit">
            <span class="countdown-value">{{ part.value }}</span>
            <span class="countdown-label">{{ part.label }}</span>
        </span>
    </p>
</template>
