<script setup>
import { reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import FormField from '../../../ui/FormField.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useProduction } from '../../../../application/useProduction.ts';
import { pageForm } from '../../../../domain/productionForm.ts';

const props = defineProps({ page: { type: Object, required: true } });
const { t } = useI18n();
const { savePage } = useProduction();
const form = reactive(pageForm(props.page));
const errors = ref({});
const saving = ref(false);
const FIELDS = ['intro', 'process', 'faq'];
const LANGUAGES = ['fr', 'en'];

watch(() => props.page, (page) => Object.assign(form, pageForm(page)));

async function save() {
    errors.value = {};
    saving.value = true;
    errors.value = (await savePage(form)).errors;
    saving.value = false;
}
</script>

<template>
    <PageSection :title="t('admin.production.texts.title')">
        <form class="texts" @submit.prevent="save">
            <template v-for="field in FIELDS" :key="field">
                <FormField v-for="language in LANGUAGES" :key="language" :label="t(`admin.production.texts.${field}`, { language: language.toUpperCase() })" :error="errors[`${field}.${language}`] ?? null">
                    <textarea v-model="form[field][language]" :name="`${field}-${language}`" rows="6" />
                </FormField>
            </template>
            <BaseButton type="submit" :loading="saving">{{ t('admin.production.save') }}</BaseButton>
        </form>
    </PageSection>
</template>

<style scoped>
.texts { display: flex; flex-direction: column; gap: var(--space-3); }
.texts > .button { align-self: flex-start; }
</style>
