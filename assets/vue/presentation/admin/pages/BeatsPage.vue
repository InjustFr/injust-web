<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PageHeader from '../../ui/PageHeader.vue';
import { useBeats } from '../../../application/useBeats.ts';
import type { BeatsAdmin } from '../../../domain/beatsForm.ts';
import BeatsPanel from '../components/beats/BeatsPanel.vue';
import PageTextsPanel from '../components/beats/PageTextsPanel.vue';
import TiersPanel from '../components/beats/TiersPanel.vue';

const { t } = useI18n();
const beats = ref<BeatsAdmin | null>(null);
await useBeats().load(beats);
</script>

<template>
    <div class="beats-page">
        <PageHeader :title="t('admin.beats.title')" :subtitle="t('admin.beats.subtitle')" />
        <template v-if="beats">
            <BeatsPanel :beats="beats.beats" />
            <TiersPanel :tiers="beats.tiers" />
            <PageTextsPanel :page="beats.page" />
        </template>
    </div>
</template>

<style scoped>
.beats-page { display: flex; flex-direction: column; gap: var(--space-6); }
</style>
