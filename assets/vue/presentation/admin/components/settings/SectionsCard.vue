<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PageSection from '../../../ui/PageSection.vue';
import { errorText } from '../../../../application/errorText.js';
import { useSettings } from '../../../../application/useSettings.js';
import { useToast } from '../../../../application/useToast.js';
import { checkoutBlocked } from '../../../../domain/settingsForm.js';
import ToggleRow from '../shared/ToggleRow.vue';

const SECTIONS = ['lessons', 'production', 'beats'];

const props = defineProps({ settings: { type: Object, required: true } });
const { t } = useI18n();
const { switchSection: saveSection, switchCheckout: saveCheckout } = useSettings();
const toast = useToast();
const checkoutError = ref(null);

function switchSection(name, enabled) {
    return toast.attempt(() => saveSection(props.settings.sections, name, enabled), t('admin.settings.saved'));
}

async function switchCheckout(enabled) {
    checkoutError.value = null;
    try {
        await saveCheckout(enabled);
    } catch (error) {
        checkoutError.value = errorText(error);
    }
}
</script>

<template>
    <PageSection :title="t('admin.settings.sections.title')">
        <div>
            <ToggleRow :label="t('admin.settings.sections.music')" :description="t('admin.settings.sections.musicHint')" :model-value="true" disabled />
            <ToggleRow
                v-for="name in SECTIONS"
                :key="name"
                :label="t(`admin.settings.sections.${name}`)"
                :model-value="settings.sections[name]"
                @update:model-value="switchSection(name, $event)"
            />
            <ToggleRow
                :label="t('admin.settings.checkout.label')"
                :description="checkoutBlocked(settings) ? t('admin.settings.checkout.blocked') : t('admin.settings.checkout.hint')"
                :error="checkoutError"
                :model-value="settings.onlineCheckout"
                :disabled="checkoutBlocked(settings)"
                @update:model-value="switchCheckout"
            />
        </div>
    </PageSection>
</template>
