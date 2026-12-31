<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import ConfirmButton from '../../../ui/ConfirmButton.vue';
import FormField from '../../../ui/FormField.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useTexts } from '../../../../application/useMusic.ts';
import { imageUrl } from '../../../../domain/imageUrl.ts';
import type { MusicText } from '../../../../domain/musicForm.ts';
import ImageFramingModal from '../shared/ImageFramingModal.vue';

const props = defineProps<{ text: MusicText }>();
const { t } = useI18n();
const { form, errors, saving, framing, upload, save, removePortrait } = useTexts(() => props.text);
const FIELDS = ['tagline', 'manifesto', 'bio'] as const;
const LANGUAGES = ['fr', 'en'] as const;

function pick(event: Event) {
    const input = event.target as HTMLInputElement;
    upload(input.files ?? []);
    input.value = '';
}
</script>

<template>
    <PageSection :title="t('admin.music.tabs.texts')">
        <form class="texts" @submit.prevent="save">
            <template v-for="field in FIELDS" :key="field">
                <FormField v-for="language in LANGUAGES" :key="language" :label="t(`admin.music.texts.${field}`, { language: language.toUpperCase() })" :error="errors[`${field}.${language}`] ?? null">
                    <textarea v-model="form[field][language]" :name="`${field}-${language}`" :rows="field === 'tagline' ? 2 : 6" />
                </FormField>
            </template>
            <FormField :label="t('admin.music.texts.hooks')" :hint="t('admin.music.texts.hooksHint')" :error="errors['hooks'] ?? null">
                <textarea v-model="form.hooks" name="hooks" rows="6" />
            </FormField>
            <BaseButton type="submit" :loading="saving">{{ t('admin.music.save') }}</BaseButton>
        </form>
    </PageSection>
    <PageSection :title="t('admin.music.portrait.title')">
        <img v-if="text.portrait" class="portrait" :src="imageUrl(text.portrait)" :alt="t('admin.music.portrait.title')" />
        <p v-else class="portrait__empty">{{ t('admin.music.portrait.none') }}</p>
        <div class="portrait__actions">
            <label class="portrait__upload">
                {{ t('admin.music.upload') }}
                <input class="visually-hidden" type="file" accept="image/*" name="portrait" @change="pick" />
            </label>
            <BaseButton v-if="text.portrait" variant="secondary" @click="framing.adjust(text.portrait)">{{ t('admin.framing.adjust') }}</BaseButton>
            <ConfirmButton v-if="text.portrait" :label="t('admin.music.remove')" @confirm="removePortrait" />
        </div>
        <ImageFramingModal v-model:open="framing.state.open" :image-id="framing.state.imageId" :kind="framing.state.kind" />
    </PageSection>
</template>

<style scoped>
.texts { display: flex; flex-direction: column; gap: var(--space-3); }
.texts > .button { align-self: flex-start; }
.portrait { max-width: 100%; max-height: 14rem; align-self: flex-start; object-fit: contain; border: 0.0625rem solid var(--color-border); border-radius: var(--radius); }
.portrait__empty { color: var(--color-subtle); font-size: var(--font-size-sm); }
.portrait__actions { display: flex; align-items: center; gap: var(--space-3); }
.portrait__upload { padding: var(--space-2) var(--space-4); border: 0.0625rem solid var(--color-border-strong); border-radius: var(--radius); font-weight: 600; cursor: pointer; }
.portrait__upload:focus-within { outline: 0.125rem solid var(--color-accent); }
</style>
