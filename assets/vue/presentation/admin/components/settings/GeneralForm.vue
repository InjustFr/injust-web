<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import FormField from '../../../ui/FormField.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useDraft } from '../../../../application/useDraft.ts';
import { useSettings } from '../../../../application/useSettings.ts';
import { useToast } from '../../../../application/useToast.ts';
import { generalForm, generalPayload } from '../../../../domain/settingsForm.ts';
import ToggleRow from '../shared/ToggleRow.vue';
import type { Settings, VatMentions } from '../../../../domain/settingsForm.ts';

const props = defineProps<{ settings: Settings }>();
const { t } = useI18n();
const { saveGeneral } = useSettings();
const toast = useToast();
const { form, save: saveDraft } = useDraft(() => props.settings, generalForm);
const errors = ref<Record<string, string>>({});
const saving = ref(false);

const VAT: (keyof VatMentions)[] = ['consumer', 'euBusiness', 'nonEuBusiness'];
const LANGUAGES = ['fr', 'en'] as const;

async function save() {
    errors.value = {};
    saving.value = true;
    await saveDraft(() => toast.attempt(async () => {
        try {
            await saveGeneral(generalPayload(form));
        } catch (error) {
            errors.value = (error as { fieldErrors?: Record<string, string> }).fieldErrors ?? {};
            throw error;
        }
    }, t('admin.settings.saved')));
    saving.value = false;
}
</script>

<template>
    <PageSection :title="t('admin.settings.general.title')">
        <form class="settings-form" @submit.prevent="save">
            <FormField :label="t('admin.settings.general.contactEmail')" :error="errors['contactEmail'] ?? null">
                <input v-model="form.contactEmail" type="email" name="contactEmail" />
            </FormField>
            <FormField :label="t('admin.settings.general.bookingUrl')" :hint="t('admin.settings.general.bookingUrlHint')" :error="errors['bookingUrl'] ?? null">
                <input v-model="form.bookingUrl" type="url" name="bookingUrl" />
            </FormField>
            <FormField v-for="kind in VAT" :key="kind" :label="t(`admin.settings.general.vat.${kind}`)" :error="errors[`vatMentions.${kind}`] ?? null">
                <input v-model="form.vatMentions[kind]" type="text" :name="`vat-${kind}`" />
            </FormField>
            <template v-for="language in LANGUAGES" :key="language">
                <FormField :label="t('admin.settings.general.seoTitle', { language: language.toUpperCase() })">
                    <input v-model="form.seoTitle[language]" type="text" :name="`seoTitle-${language}`" />
                </FormField>
                <FormField :label="t('admin.settings.general.seoDescription', { language: language.toUpperCase() })">
                    <textarea v-model="form.seoDescription[language]" :name="`seoDescription-${language}`" />
                </FormField>
            </template>
            <FormField :label="t('admin.settings.general.googleVerification')" :hint="t('admin.settings.general.googleVerificationHint')" :error="errors['googleSiteVerification'] ?? null">
                <input v-model="form.googleSiteVerification" type="text" name="googleSiteVerification" maxlength="100" autocomplete="off" spellcheck="false" />
            </FormField>
            <ToggleRow v-model="form.searchIndexing" :label="t('admin.settings.general.searchIndexing')" :description="t('admin.settings.general.searchIndexingHint')" />
            <BaseButton type="submit" :loading="saving">{{ t('admin.settings.save') }}</BaseButton>
        </form>
    </PageSection>
</template>

<style scoped>
.settings-form { display: flex; flex-direction: column; gap: var(--space-3); }
.settings-form > .button { align-self: flex-start; }
</style>
