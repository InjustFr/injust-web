import { computed, effectScope, ref, shallowRef, watch } from 'vue';
import type { EffectScope, Ref } from 'vue';
import type { Order, OrderStatus, Totals } from '../domain/ordersView.ts';
import { useToast } from './useToast.ts';
import { exportUrl, loadOrders, loadTotals } from '../infrastructure/api/orders.ts';

type Shown = { year: number; status: OrderStatus | ''; orders: Ref<Order[] | null>; totals: Ref<Totals | null> };

export function useOrders() {
    const toast = useToast();
    const year = ref(new Date().getFullYear());
    const status = ref<OrderStatus | ''>('');
    const owner = effectScope();
    const source = shallowRef<Shown>();
    let shown: EffectScope | undefined;
    let wanted: EffectScope | undefined;

    async function show() {
        if (wanted !== shown) wanted?.stop();
        const scope = owner.run(() => effectScope()) as EffectScope;
        const next: Shown = { year: year.value, status: status.value, orders: ref(null), totals: ref(null) };
        wanted = scope;
        try {
            await scope.run(() => Promise.all([loadOrders(next, next.orders), loadTotals(next.year, next.totals)]));
        } catch (error) {
            scope.stop();
            if (wanted !== scope) return;
            if (source.value) ({ year: year.value, status: status.value } = source.value);
            throw error;
        }
        if (wanted !== scope) return;
        source.value = next;
        shown?.stop();
        shown = scope;
    }

    watch([year, status], () => toast.attempt(show));
    const shownYear = computed(() => source.value?.year);
    const orders = computed(() => source.value?.orders.value ?? []);
    const totals = computed(() => source.value?.totals.value ?? null);
    return { year, status, shownYear, orders, totals, exportUrl, loaded: show() };
}
