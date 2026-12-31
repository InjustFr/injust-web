<script setup lang="ts">
import { ArrowDown, ArrowUp } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import IconButton from '../../../ui/IconButton.vue';

defineProps<{ first?: boolean; last?: boolean }>();
const emit = defineEmits<{ move: [delta: number] }>();
const { t } = useI18n();
</script>

<template>
    <IconButton :icon="ArrowUp" :label="t('admin.music.moveUp')" :disabled="first" @click="emit('move', -1)" />
    <IconButton :icon="ArrowDown" :label="t('admin.music.moveDown')" :disabled="last" @click="emit('move', 1)" />
</template>
