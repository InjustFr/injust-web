<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import ConfirmButton from '../../../ui/ConfirmButton.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useImageFraming } from '../../../../application/useImageFraming.ts';
import { useSettings } from '../../../../application/useSettings.ts';
import { useToast } from '../../../../application/useToast.ts';
import { imageUrl } from '../../../../domain/imageUrl.ts';
import ImageFramingModal from '../shared/ImageFramingModal.vue';
import type { Settings, SiteImage } from '../../../../domain/settingsForm.ts';

const SLOTS: { name: SiteImage; field: 'logoImage' | 'heroImage'; framed: boolean }[] = [
    { name: 'logo', field: 'logoImage', framed: false },
    { name: 'hero', field: 'heroImage', framed: true },
];

defineProps<{ settings: Settings }>();
const { t } = useI18n();
const { imageBody, uploadImage, removeImage } = useSettings();
const toast = useToast();
const framing = useImageFraming('hero', imageUrl);

function upload({ name, field, framed }: (typeof SLOTS)[number], { target }: Event) {
    if (!(target instanceof HTMLInputElement)) return;
    const body = imageBody(target.files ?? []);
    target.value = '';
    if (!body) return;
    toast.attempt(async () => {
        const settings = await uploadImage(name, body);
        if (framed) framing.uploaded(settings[field]);
    }, t('admin.settings.saved'));
}

function adjust(id: string | null) {
    if (id) framing.adjust(id);
}

function remove(slot: SiteImage) {
    toast.attempt(() => removeImage(slot), t('admin.settings.saved'));
}
</script>

<template>
    <PageSection :title="t('admin.settings.images.title')">
        <div class="images">
            <div v-for="slot in SLOTS" :key="slot.name" class="images__slot">
                <span class="images__label">{{ t(`admin.settings.images.${slot.name}`) }}</span>
                <img v-if="settings[slot.field]" class="images__preview" :src="imageUrl(settings[slot.field]) ?? undefined" :alt="t(`admin.settings.images.${slot.name}`)" />
                <p v-else class="images__empty">{{ t('admin.settings.images.none') }}</p>
                <div class="images__actions">
                    <label class="images__upload">
                        {{ t('admin.settings.images.upload') }}
                        <input class="visually-hidden" type="file" accept="image/*" :name="`image-${slot.name}`" @change="upload(slot, $event)" />
                    </label>
                    <BaseButton v-if="slot.framed && settings[slot.field]" variant="secondary" @click="adjust(settings[slot.field])">{{ t('admin.framing.adjust') }}</BaseButton>
                    <ConfirmButton v-if="settings[slot.field]" :label="t('admin.settings.images.remove')" @confirm="remove(slot.name)" />
                </div>
            </div>
        </div>
        <ImageFramingModal v-model:open="framing.state.open" :image-id="framing.state.imageId" :kind="framing.state.kind" />
    </PageSection>
</template>

<style scoped>
.images { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: var(--space-4); }
.images__slot { display: flex; flex-direction: column; gap: var(--space-2); }
.images__label { color: var(--color-muted); font-size: var(--font-size-xs); font-weight: 600; letter-spacing: var(--tracking-caps); text-transform: uppercase; }
.images__preview { max-width: 100%; max-height: 10rem; object-fit: contain; align-self: flex-start; border: 0.0625rem solid var(--color-border); border-radius: var(--radius); background: var(--color-hover); }
.images__empty { color: var(--color-subtle); font-size: var(--font-size-sm); }
.images__actions { display: flex; align-items: center; gap: var(--space-3); }
.images__upload { padding: var(--space-2) var(--space-4); border: 0.0625rem solid var(--color-border-strong); border-radius: var(--radius); font-weight: 600; cursor: pointer; }
.images__upload:focus-within { outline: 0.125rem solid var(--color-accent); }
</style>
