<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../ui/BaseButton.vue';
import FormField from '../../ui/FormField.vue';
import PageHeader from '../../ui/PageHeader.vue';
import { useDraft } from '../../../application/useDraft.js';
import { useLegal } from '../../../application/useLegal.js';
import { useToast } from '../../../application/useToast.js';
import { formatDay } from '../../../i18n/day.js';
import { currentLanguage } from '../../../i18n/locale.js';
import LegalTabs from '../components/legal/LegalTabs.vue';
import { LEGAL_KINDS, legalDraft, legalDraftChanged, legalPublicPath } from '../../../domain/settingsForm.js';

const { t } = useI18n();
const { load, save: saveDocument } = useLegal();
const toast = useToast();
const documents = ref([]);
await load(documents);

const kind = ref(LEGAL_KINDS[0]);
const current = computed(() => documents.value.find((document) => document.kind === kind.value));
const { form: draft, save: saveDraft } = useDraft(() => current.value, legalDraft, (document) => document?.kind);
const saving = ref(false);
const changed = computed(() => legalDraftChanged(current.value, draft));

async function save() {
    saving.value = true;
    await saveDraft(() => toast.attempt(() => saveDocument(kind.value, { fr: draft.fr, en: draft.en }), t('admin.legal.saved')));
    saving.value = false;
}
</script>

<template>
    <div class="legal-page">
        <PageHeader :title="t('admin.legal.title')" :subtitle="t('admin.legal.subtitle')" />
        <LegalTabs v-model="kind" />
        <form v-if="current" class="legal-page__form" @submit.prevent="save">
            <p class="legal-page__meta">
                {{ t('admin.legal.version', { version: current.version }) }}
                · {{ t('admin.legal.updated', { date: formatDay(current.updatedAt) }) }}
                · <a :href="legalPublicPath(kind, currentLanguage())" target="_blank" rel="noopener">{{ t('admin.legal.viewPublic') }}</a>
            </p>
            <p class="legal-page__meta">{{ t('admin.legal.placeholders') }}</p>
            <FormField :label="t('admin.legal.french')">
                <textarea v-model="draft.fr" name="body-fr" rows="16" />
            </FormField>
            <FormField :label="t('admin.legal.english')">
                <textarea v-model="draft.en" name="body-en" rows="16" />
            </FormField>
            <BaseButton type="submit" :loading="saving" :disabled="!changed">{{ t('admin.legal.save') }}</BaseButton>
        </form>
        <p v-else class="legal-page__meta">{{ t('admin.legal.missing') }}</p>
    </div>
</template>

<style scoped>
.legal-page { display: flex; flex-direction: column; gap: var(--space-5); }
.legal-page__form { display: flex; flex-direction: column; gap: var(--space-3); }
.legal-page__form > .button { align-self: flex-start; }
.legal-page__meta { color: var(--color-muted); font-size: var(--font-size-sm); }
.legal-page__form :deep(textarea) { font-family: var(--font-mono); }
</style>
