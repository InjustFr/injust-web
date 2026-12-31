<script setup lang="ts">
import { Pencil, Plus, Trash2, Disc3 } from '@lucide/vue';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import ConfirmButton from '../../../ui/ConfirmButton.vue';
import EmptyState from '../../../ui/EmptyState.vue';
import IconButton from '../../../ui/IconButton.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useProduction } from '../../../../application/useProduction.ts';
import { imageUrl } from '../../../../domain/imageUrl.ts';
import { useImageFocus } from '../../../../application/useImageFraming.ts';
import OrderButtons from '../shared/OrderButtons.vue';
import PortfolioModal from './PortfolioModal.vue';
import type { PortfolioItem } from '../../../../domain/productionForm.ts';

defineProps<{ items: PortfolioItem[] }>();
const { t } = useI18n();
const { moveItem, removeItem } = useProduction();
const focus = useImageFocus();
const editing = ref<string | null>(null);
const open = ref(false);

function edit(id: string | null) {
    editing.value = id;
    open.value = true;
}
</script>

<template>
    <PageSection :title="t('admin.production.portfolio.title')" :count="items.length">
        <template #actions>
            <BaseButton @click="edit(null)"><Plus size="1rem" aria-hidden="true" />{{ t('admin.production.portfolio.new') }}</BaseButton>
        </template>
        <EmptyState v-if="items.length === 0" :icon="Disc3" :title="t('admin.production.portfolio.empty')" />
        <ul v-else class="rows">
            <li v-for="(item, index) in items" :key="item.id" class="rows__item">
                <img v-if="item.cover" class="rows__thumb" :src="imageUrl(item.cover)" :style="{ objectPosition: focus.position(item.cover) }" alt="" />
                <span v-else class="rows__thumb rows__thumb--empty" />
                <span class="rows__label">
                    {{ item.title }}
                    <span class="rows__sub">{{ item.artist }}<template v-if="item.year !== null"> · {{ item.year }}</template> · {{ item.roles.map((role) => t(`admin.production.kinds.${role}`)).join(', ') }}</span>
                </span>
                <OrderButtons :first="index === 0" :last="index === items.length - 1" @move="(delta) => moveItem(item.id, delta)" />
                <IconButton :icon="Pencil" :label="t('admin.production.edit')" @click="edit(item.id)" />
                <ConfirmButton :icon="Trash2" :label="t('admin.production.delete')" @confirm="removeItem(item.id)" />
            </li>
        </ul>
        <PortfolioModal v-model:open="open" :item="items.find((item) => item.id === editing) ?? null" />
    </PageSection>
</template>
