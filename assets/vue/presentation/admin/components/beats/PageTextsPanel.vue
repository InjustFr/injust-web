<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import FormField from '../../../ui/FormField.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useBeats } from '../../../../application/useBeats.ts';
import { useToast } from '../../../../application/useToast.ts';
import { useDraft } from '../../../../application/useDraft.ts';
import { pageForm } from '../../../../domain/beatsForm.ts';
import type { BeatsText } from '../../../../domain/beatsForm.ts';

const props = defineProps<{ page: BeatsText }>();
const { t } = useI18n();
const { savePage } = useBeats();
const toast = useToast();
const { form, save: saveDraft } = useDraft(() => props.page, pageForm);
const errors = ref<Record<string, string>>({});
const saving = ref(false);
const FIELDS = ['intro', 'faq'] as const;
const LANGUAGES = ['fr', 'en'] as const;

async function save() {
    errors.value = {};
    saving.value = true;
    await saveDraft(() => toast.attempt(async () => {
        try {
            await savePage(form);
        } catch (error) {
            errors.value = (error as { fieldErrors?: Record<string, string> }).fieldErrors ?? {};
            throw error;
        }
    }, t('admin.beats.saved')));
    saving.value = false;
}
</script>

<template>
    <PageSection :title="t('admin.beats.texts.title')">
        <form class="texts" @submit.prevent="save">
            <template v-for="field in FIELDS" :key="field">
                <FormField v-for="language in LANGUAGES" :key="language" :label="t(`admin.beats.texts.${field}`, { language: language.toUpperCase() })" :error="errors[`${field}.${language}`] ?? null">
                    <textarea v-model="form[field][language]" :name="`${field}-${language}`" rows="6" />
                </FormField>
            </template>
            <BaseButton type="submit" :loading="saving">{{ t('admin.beats.save') }}</BaseButton>
        </form>
    </PageSection>
</template>

<style scoped>
.texts { display: flex; flex-direction: column; gap: var(--space-3); }
.texts > .button { align-self: flex-start; }
</style>
