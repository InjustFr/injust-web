<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PageHeader from '../../ui/PageHeader.vue';
import { useApi } from '../../../infrastructure/useApi.js';
import GeneralForm from '../components/settings/GeneralForm.vue';
import IdentityForm from '../components/settings/IdentityForm.vue';
import ImagesCard from '../components/settings/ImagesCard.vue';
import SectionsCard from '../components/settings/SectionsCard.vue';

const { t } = useI18n();
const settings = ref(null);
await useApi().load('/api/admin/settings', settings);
</script>

<template>
    <div class="settings-page">
        <PageHeader :title="t('admin.settings.title')" :subtitle="t('admin.settings.subtitle')" />
        <SectionsCard :settings="settings" />
        <IdentityForm :settings="settings" />
        <GeneralForm :settings="settings" />
        <ImagesCard :settings="settings" />
    </div>
</template>

<style scoped>
.settings-page { display: flex; flex-direction: column; gap: var(--space-7); }
</style>
