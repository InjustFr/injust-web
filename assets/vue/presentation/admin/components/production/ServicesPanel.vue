<script setup lang="ts">
import { Pencil, Plus, SlidersHorizontal, Trash2 } from '@lucide/vue';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import ConfirmButton from '../../../ui/ConfirmButton.vue';
import EmptyState from '../../../ui/EmptyState.vue';
import IconButton from '../../../ui/IconButton.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useProduction } from '../../../../application/useProduction.ts';
import { formatMoney } from '../../../../i18n/money.ts';
import OrderButtons from '../shared/OrderButtons.vue';
import ServiceModal from './ServiceModal.vue';
import type { ProductionService } from '../../../../domain/productionForm.ts';

defineProps<{ services: ProductionService[] }>();
const { t } = useI18n();
const { moveService, removeService } = useProduction();
const editing = ref<string | null>(null);
const open = ref(false);
const priceLabel = (service: ProductionService) => {
    if (service.pricing === 'fixed') return formatMoney(service.price.cents);
    return service.price.cents === 0 ? t('admin.production.services.onQuote') : t('admin.production.services.from', { price: formatMoney(service.price.cents) });
};

function edit(id: string | null) {
    editing.value = id;
    open.value = true;
}
</script>

<template>
    <PageSection :title="t('admin.production.services.title')" :count="services.length">
        <template #actions>
            <BaseButton @click="edit(null)"><Plus size="1rem" aria-hidden="true" />{{ t('admin.production.services.new') }}</BaseButton>
        </template>
        <EmptyState v-if="services.length === 0" :icon="SlidersHorizontal" :title="t('admin.production.services.empty')" />
        <ul v-else class="rows">
            <li v-for="(service, index) in services" :key="service.id" class="rows__item">
                <span class="rows__label">
                    {{ service.title.en || service.title.fr }}
                    <span class="rows__sub">{{ t(`admin.production.kinds.${service.kind}`) }} · {{ priceLabel(service) }}<template v-if="service.deliveryDays !== null"> · {{ t('admin.production.services.days', { count: service.deliveryDays }) }}</template></span>
                </span>
                <OrderButtons :first="index === 0" :last="index === services.length - 1" @move="(delta) => moveService(service.id, delta)" />
                <IconButton :icon="Pencil" :label="t('admin.production.edit')" @click="edit(service.id)" />
                <ConfirmButton :icon="Trash2" :label="t('admin.production.delete')" @confirm="removeService(service.id)" />
            </li>
        </ul>
        <ServiceModal v-model:open="open" :service="services.find((service) => service.id === editing) ?? null" />
    </PageSection>
</template>
