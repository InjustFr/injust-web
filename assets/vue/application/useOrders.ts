import { computed, ref, shallowRef, watch } from 'vue';
import type { Ref } from 'vue';
import type { Order, OrderStatus, Totals } from '../domain/ordersView.ts';
import { useToast } from './useToast.ts';
import { exportUrl, loadOrders, loadTotals } from '../infrastructure/api/orders.ts';

function lastChoice<T, C>(initial: T, load: (choice: C, target: Ref<T | null>) => Promise<T>) {
    const source: { value: unknown } = shallowRef(ref(initial));
    let latest = 0;
    return {
        value: computed(() => (source.value as Ref<T>).value),
        async show(choice: C) {
            const target = ref(null) as Ref<T | null>;
            const asked = ++latest;
            target.value ??= await load(choice, target);
            if (asked === latest) source.value = target;
        },
    };
}

export function useOrders() {
    const toast = useToast();
    const year = ref(new Date().getFullYear());
    const status = ref<OrderStatus | ''>('');
    const orders = lastChoice<Order[], { status: OrderStatus | ''; year: number }>([], loadOrders);
    const totals = lastChoice<Totals | null, number>(null, loadTotals);
    const show = () => Promise.all([orders.show({ status: status.value, year: year.value }), totals.show(year.value)]);
    watch([year, status], () => toast.attempt(show));
    return { year, status, orders: orders.value, totals: totals.value, exportUrl, loaded: show() };
}
