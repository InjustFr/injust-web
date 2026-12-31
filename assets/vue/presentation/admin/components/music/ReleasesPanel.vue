<script setup lang="ts">
import { Disc3, Pencil, Plus, Star, Trash2 } from '@lucide/vue';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import ConfirmButton from '../../../ui/ConfirmButton.vue';
import EmptyState from '../../../ui/EmptyState.vue';
import IconButton from '../../../ui/IconButton.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useReleases } from '../../../../application/useReleases.ts';
import { imageUrl } from '../../../../domain/imageUrl.ts';
import { useImageFocus } from '../../../../application/useImageFraming.ts';
import type { Finder, Release } from '../../../../domain/musicForm.ts';
import OrderButtons from '../shared/OrderButtons.vue';
import ReleaseModal from './ReleaseModal.vue';

defineProps<{ releases: Release[]; finders: Finder[] }>();
const { t } = useI18n();
const { move, feature, remove } = useReleases();
const focus = useImageFocus();
const editing = ref<string | null>(null);
const open = ref(false);

function edit(id: string | null) {
    editing.value = id;
    open.value = true;
}
</script>

<template>
    <PageSection :title="t('admin.music.tabs.releases')" :count="releases.length">
        <template #actions>
            <BaseButton @click="edit(null)"><Plus size="1rem" aria-hidden="true" />{{ t('admin.music.releases.new') }}</BaseButton>
        </template>
        <EmptyState :icon="Disc3" v-if="releases.length === 0" :title="t('admin.music.releases.empty')" />
        <ul v-else class="rows">
            <li v-for="(release, index) in releases" :key="release.id" class="rows__item">
                <img v-if="release.cover" class="rows__thumb" :src="imageUrl(release.cover)" :style="{ objectPosition: focus.position(release.cover) }" alt="" />
                <span v-else class="rows__thumb rows__thumb--empty" />
                <span class="rows__label">
                    {{ release.title }}
                    <span class="rows__sub">{{ t(`admin.music.releases.types.${release.type}`) }} · {{ release.releaseDate }}<template v-if="release.upcoming"> · {{ t('admin.music.releases.upcoming') }}</template></span>
                </span>
                <IconButton :icon="Star" :label="t('admin.music.releases.featured')" :pressed="release.featured" @click="feature(release)" />
                <OrderButtons :first="index === 0" :last="index === releases.length - 1" @move="(delta) => move(release.id, delta)" />
                <IconButton :icon="Pencil" :label="t('admin.music.edit')" @click="edit(release.id)" />
                <ConfirmButton :icon="Trash2" :label="t('admin.music.delete')" @confirm="remove(release.id)" />
            </li>
        </ul>
        <ReleaseModal v-model:open="open" :finders="finders" :release="releases.find((release) => release.id === editing) ?? null" @saved="editing = $event" />
    </PageSection>
</template>
