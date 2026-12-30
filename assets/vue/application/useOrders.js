import { computed, ref, shallowRef, watch } from 'vue';
import { useToast } from './useToast.js';
import { exportUrl, loadOrders, loadTotals } from '../infrastructure/api/orders.js';

function lastChoice(initial, load) {
    const source = shallowRef(ref(initial));
    let wanted = null;
    return {
        value: computed(() => source.value.value),
        async show(choice) {
            const target = ref(null);
            wanted = target;
            await load(choice, target);
            if (wanted === target && target.value !== null) source.value = target;
        },
    };
}

export function useOrders() {
    const toast = useToast();
    const year = ref(new Date().getFullYear());
    const status = ref('');
    const orders = lastChoice([], loadOrders);
    const totals = lastChoice(null, loadTotals);
    const show = () => Promise.all([orders.show({ status: status.value, year: year.value }), totals.show(year.value)]);
    watch([year, status], () => toast.attempt(show));
    return { year, status, orders: orders.value, totals: totals.value, exportUrl, loaded: show() };
}
