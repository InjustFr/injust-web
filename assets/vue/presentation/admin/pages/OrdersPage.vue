<script setup lang="ts">
import { Download, ShoppingBag } from '@lucide/vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../ui/BaseButton.vue';
import BaseSelect from '../../ui/BaseSelect.vue';
import EmptyState from '../../ui/EmptyState.vue';
import PageHeader from '../../ui/PageHeader.vue';
import { useOrders } from '../../../application/useOrders.ts';
import OrdersTable from '../components/orders/OrdersTable.vue';
import TotalsPanel from '../components/orders/TotalsPanel.vue';
import { STATUSES, yearOptions } from '../../../domain/ordersView.ts';

const { t } = useI18n();
const { year, status, shownYear, orders, totals, exportUrl, loaded } = useOrders();
const years = yearOptions(year.value).map((value) => ({ value, label: String(value) }));
const statuses = computed(() => [{ value: '' as const, label: t('admin.orders.allStatuses') }, ...STATUSES.map((value) => ({ value, label: t(`admin.orders.statuses.${value}`) }))]);

await loaded;
</script>

<template>
    <div class="orders-page">
        <PageHeader :title="t('admin.orders.title')" :subtitle="t('admin.orders.subtitle')">
            <BaseButton variant="ghost" :href="exportUrl(year)"><Download size="1rem" aria-hidden="true" />{{ t('admin.orders.export') }}</BaseButton>
        </PageHeader>
        <div class="orders-page__filters">
            <label class="orders-page__filter">{{ t('admin.orders.year') }}<BaseSelect v-model="year" :options="years" name="year" /></label>
            <label class="orders-page__filter">{{ t('admin.orders.status') }}<BaseSelect v-model="status" :options="statuses" name="status" /></label>
        </div>
        <TotalsPanel v-if="totals && shownYear !== undefined" :totals="totals" :year="shownYear" />
        <EmptyState v-if="orders.length === 0" :icon="ShoppingBag" :title="t('admin.orders.empty')" />
        <OrdersTable v-else :orders="orders" />
    </div>
</template>

<style scoped>
.orders-page { display: flex; flex-direction: column; gap: var(--space-5); }
.orders-page__filters { display: flex; flex-wrap: wrap; gap: var(--space-4); }
.orders-page__filter { display: flex; flex-direction: column; gap: var(--space-1); color: var(--color-muted); font-size: var(--font-size-sm); font-weight: 600; }
</style>
