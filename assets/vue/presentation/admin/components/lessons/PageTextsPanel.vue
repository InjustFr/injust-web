<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import FormField from '../../../ui/FormField.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useLessons } from '../../../../application/useLessons.ts';
import { useDraft } from '../../../../application/useDraft.ts';
import { pageForm } from '../../../../domain/lessonsForm.ts';
import type { LessonsText } from '../../../../domain/lessonsForm.ts';

const props = defineProps<{ page: LessonsText }>();
const { t } = useI18n();
const { savePage } = useLessons();
const { form, save: saveDraft } = useDraft(() => props.page, pageForm);
const errors = ref<Record<string, string>>({});
const saving = ref(false);
const FIELDS = ['intro', 'faq'] as const;
const LANGUAGES = ['fr', 'en'] as const;

async function save() {
    errors.value = {};
    saving.value = true;
    await saveDraft(async () => {
        const result = await savePage(form);
        errors.value = result.errors;
        return result.done;
    });
    saving.value = false;
}
</script>

<template>
    <PageSection :title="t('admin.lessons.texts.title')">
        <form class="texts" @submit.prevent="save">
            <template v-for="field in FIELDS" :key="field">
                <FormField v-for="language in LANGUAGES" :key="language" :label="t(`admin.lessons.texts.${field}`, { language: language.toUpperCase() })" :error="errors[`${field}.${language}`] ?? null">
                    <textarea v-model="form[field][language]" :name="`${field}-${language}`" rows="6" />
                </FormField>
            </template>
            <BaseButton type="submit" :loading="saving">{{ t('admin.lessons.save') }}</BaseButton>
        </form>
    </PageSection>
</template>

<style scoped>
.texts { display: flex; flex-direction: column; gap: var(--space-3); }
.texts > .button { align-self: flex-start; }
</style>
