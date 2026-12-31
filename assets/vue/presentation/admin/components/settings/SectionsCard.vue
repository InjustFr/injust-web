<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PageSection from '../../../ui/PageSection.vue';
import { errorText } from '../../../../application/errorText.ts';
import { useSettings } from '../../../../application/useSettings.ts';
import { useToast } from '../../../../application/useToast.ts';
import { checkoutBlocked } from '../../../../domain/settingsForm.ts';
import ToggleRow from '../shared/ToggleRow.vue';
import type { Section, Settings } from '../../../../domain/settingsForm.ts';

const SECTIONS: Section[] = ['lessons', 'production', 'beats'];

const props = defineProps<{ settings: Settings }>();
const { t } = useI18n();
const { switchSection: saveSection, switchCheckout: saveCheckout } = useSettings();
const toast = useToast();
const checkoutError = ref<string | null>(null);

function switchSection(name: Section, enabled: boolean) {
    return toast.attempt(() => saveSection(props.settings.sections, name, enabled), t('admin.settings.saved'));
}

async function switchCheckout(enabled: boolean) {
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
