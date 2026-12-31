<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import PageHeader from '../../ui/PageHeader.vue';
import { useProduction } from '../../../application/useProduction.ts';
import PageTextsPanel from '../components/production/PageTextsPanel.vue';
import PortfolioPanel from '../components/production/PortfolioPanel.vue';
import ServicesPanel from '../components/production/ServicesPanel.vue';

const { t } = useI18n();
const { production, load } = useProduction();
await load();
</script>

<template>
    <div class="production-page">
        <PageHeader :title="t('admin.production.title')" :subtitle="t('admin.production.subtitle')" />
        <template v-if="production">
            <ServicesPanel :services="production.services" />
            <PortfolioPanel :items="production.portfolio" />
            <PageTextsPanel :page="production.page" />
        </template>
    </div>
</template>

<style scoped>
.production-page { display: flex; flex-direction: column; gap: var(--space-6); }
</style>
