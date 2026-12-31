<script setup lang="ts">
import { Archive, Pencil, Plus, Trash2 } from '@lucide/vue';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import ConfirmButton from '../../../ui/ConfirmButton.vue';
import EmptyState from '../../../ui/EmptyState.vue';
import IconButton from '../../../ui/IconButton.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useLicences } from '../../../../application/useLicences.ts';
import { useToast } from '../../../../application/useToast.ts';
import { intlLocale } from '../../../../i18n/locale.ts';
import { capsOf } from '../../../../domain/beatsForm.ts';
import type { LicenceTier } from '../../../../domain/beatsForm.ts';
import type { Cents } from '../../../../domain/cents.ts';
import OrderButtons from '../shared/OrderButtons.vue';
import TierModal from './TierModal.vue';

const props = defineProps<{ tiers: LicenceTier[] }>();
const { t } = useI18n();
const licences = useLicences();
const toast = useToast();
const editing = ref<string | null>(null);
const open = ref(false);
const reorder = (id: string, delta: number) => toast.attempt(() => licences.move(props.tiers, id, delta));
const remove = (id: string) => toast.attempt(() => licences.remove(id), t('admin.beats.saved'));
const euros = (cents: Cents) => new Intl.NumberFormat(intlLocale(), { style: 'currency', currency: 'EUR' }).format(cents / 100);
const number = (count: number) => new Intl.NumberFormat(intlLocale()).format(count);

function edit(id: string | null) {
    editing.value = id;
    open.value = true;
}
</script>

<template>
    <PageSection :title="t('admin.beats.tiers.title')" :count="tiers.length">
        <template #actions>
            <BaseButton @click="edit(null)"><Plus size="1rem" aria-hidden="true" />{{ t('admin.beats.tiers.new') }}</BaseButton>
        </template>
        <EmptyState v-if="tiers.length === 0" :icon="Archive" :title="t('admin.beats.tiers.empty')" />
        <ul v-else class="rows">
            <li v-for="(tier, index) in tiers" :key="tier.id" class="rows__item">
                <span class="rows__label">
                    {{ tier.name.en || tier.name.fr }}
                    <span class="rows__sub">
                        <span class="tabular">{{ euros(tier.price.cents) }}</span>
                        · {{ tier.deliverables.map((deliverable) => t(`admin.beats.deliverables.${deliverable}`)).join(', ') }}
                        <template v-for="[cap, count] in capsOf(tier)" :key="cap"> · {{ t(`admin.beats.tiers.caps.${cap}`, { count: number(count) }) }}</template>
                    </span>
                </span>
                <span v-if="tier.exclusive" class="badge">{{ t('admin.beats.tiers.exclusiveBadge') }}</span>
                <OrderButtons :first="index === 0" :last="index === tiers.length - 1" @move="(delta) => reorder(tier.id, delta)" />
                <IconButton :icon="Pencil" :label="t('admin.beats.edit')" @click="edit(tier.id)" />
                <ConfirmButton :icon="Trash2" :label="t('admin.beats.delete')" @confirm="remove(tier.id)" />
            </li>
        </ul>
        <TierModal v-model:open="open" :tier="tiers.find((tier) => tier.id === editing) ?? null" />
    </PageSection>
</template>

<style scoped>
.badge { padding: 0 var(--space-2); border: 0.0625rem solid var(--color-ink); border-radius: var(--radius); font-size: var(--font-size-xs); font-weight: 600; }
</style>
