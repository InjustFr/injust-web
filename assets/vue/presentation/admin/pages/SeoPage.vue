<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../ui/BaseButton.vue';
import PageHeader from '../../ui/PageHeader.vue';
import PageSection from '../../ui/PageSection.vue';
import { useSeo } from '../../../application/useSeo.ts';
import SeoCard from '../components/seo/SeoCard.vue';
import type { SeoAdmin } from '../../../domain/seoForm.ts';

const { t } = useI18n();
const { load } = useSeo();
const seo = ref<SeoAdmin | null>(null);
await load(seo);
</script>

<template>
    <div v-if="seo" class="seo-page">
        <PageHeader :title="t('admin.seo.title')" :subtitle="t('admin.seo.subtitle')" />
        <PageSection :title="t('admin.seo.pages.home')">
            <p class="seo-page__home">{{ t('admin.seo.homeHint') }}</p>
            <p v-if="seo.home.title.en || seo.home.title.fr" class="seo-page__home"><strong>{{ seo.home.title.en || seo.home.title.fr }}</strong></p>
            <BaseButton href="/admin/settings" variant="secondary">{{ t('admin.seo.editHome') }}</BaseButton>
        </PageSection>
        <SeoCard v-for="page in seo.pages" :key="page.key" :page="page" />
    </div>
</template>

<style scoped>
.seo-page { display: flex; flex-direction: column; gap: var(--space-5); }
.seo-page__home { margin: 0 0 var(--space-2); color: var(--color-muted); }
</style>
