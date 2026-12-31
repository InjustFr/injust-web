<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import BaseModal from '../../../ui/BaseModal.vue';
import BaseSelect from '../../../ui/BaseSelect.vue';
import FormField from '../../../ui/FormField.vue';
import { useLinks } from '../../../../application/useLinks.ts';
import { useToast } from '../../../../application/useToast.ts';
import { linkForm } from '../../../../domain/linksForm.ts';
import { NETWORKS } from '../../../../domain/musicForm.ts';
import ToggleRow from '../shared/ToggleRow.vue';
import type { BioLink } from '../../../../domain/linksForm.ts';

const props = defineProps<{ link: BioLink | null }>();
const open = defineModel<boolean>('open', { required: true });
const { t } = useI18n();
const { save: saveLink } = useLinks();
const toast = useToast();
const form = reactive(linkForm(null));
const errors = ref<Record<string, string>>({});
const saving = ref(false);
const LANGUAGES = ['fr', 'en'] as const;
const icons = [{ value: '', label: t('admin.links.noIcon') }, ...NETWORKS.map((value) => ({ value, label: t(`admin.music.networks.${value}`) }))];

watch(open, (isOpen) => {
    if (!isOpen) return;
    errors.value = {};
    Object.assign(form, linkForm(props.link));
});

function chooseIcon(value: string | number | null) {
    form.icon = NETWORKS.find((network) => network === value) ?? '';
}

async function save() {
    errors.value = {};
    saving.value = true;
    const done = await toast.attempt(async () => {
        try {
            await saveLink(props.link, form);
        } catch (error) {
            errors.value = (error as { fieldErrors?: Record<string, string> }).fieldErrors ?? {};
            throw error;
        }
    }, t('admin.links.saved'));
    saving.value = false;
    if (done) open.value = false;
}
</script>

<template>
    <BaseModal v-model:open="open" :title="link ? t('admin.links.edit') : t('admin.links.new')">
        <form class="link-form" @submit.prevent="save">
            <FormField v-for="language in LANGUAGES" :key="language" :label="t('admin.links.label', { language: language.toUpperCase() })" :error="errors[`label.${language}`] ?? errors['label'] ?? null">
                <input v-model="form.label[language]" type="text" :name="`label-${language}`" maxlength="80" />
            </FormField>
            <FormField :label="t('admin.links.url')" :hint="t('admin.links.urlHint')" :error="errors['url'] ?? null">
                <input v-model="form.url" type="url" name="url" maxlength="255" required />
            </FormField>
            <FormField :label="t('admin.links.icon')" as="div" :error="errors['icon'] ?? null">
                <BaseSelect :model-value="form.icon" :options="icons" name="icon" @update:model-value="chooseIcon" />
            </FormField>
            <ToggleRow v-model="form.highlighted" :label="t('admin.links.highlighted')" :description="t('admin.links.highlightedHint')" />
            <ToggleRow v-model="form.visible" :label="t('admin.links.visible')" />
            <BaseButton type="submit" :loading="saving">{{ t('admin.links.save') }}</BaseButton>
        </form>
    </BaseModal>
</template>

<style scoped>
.link-form { display: flex; flex-direction: column; gap: var(--space-3); }
.link-form > .button { align-self: flex-start; }
</style>
