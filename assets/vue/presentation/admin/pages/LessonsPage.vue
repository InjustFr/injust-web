<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import PageHeader from '../../ui/PageHeader.vue';
import { useLessons } from '../../../application/useLessons.ts';
import OffersPanel from '../components/lessons/OffersPanel.vue';
import PageTextsPanel from '../components/lessons/PageTextsPanel.vue';

const { t } = useI18n();
const { lessons, load } = useLessons();
await load();
</script>

<template>
    <div class="lessons-page">
        <PageHeader :title="t('admin.lessons.title')" :subtitle="t('admin.lessons.subtitle')" />
        <template v-if="lessons">
            <OffersPanel :offers="lessons.offers" />
            <PageTextsPanel :page="lessons.page" />
        </template>
    </div>
</template>

<style scoped>
.lessons-page { display: flex; flex-direction: column; gap: var(--space-6); }
</style>
