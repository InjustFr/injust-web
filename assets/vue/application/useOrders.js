import { computed, effectScope, ref, shallowRef, watch } from 'vue';
import { useToast } from './useToast.js';
import { exportUrl, loadOrders, loadTotals } from '../infrastructure/api/orders.js';

function lastChoice(initial, load) {
    const owner = effectScope();
    const source = shallowRef(ref(initial));
    let shown = null;
    let wanted = null;
    return {
        value: computed(() => source.value.value),
        async show(choice) {
            if (wanted !== shown) wanted?.stop();
            const scope = owner.run(() => effectScope());
            const target = ref(null);
            wanted = scope;
            try {
                target.value ??= await scope.run(() => load(choice, target));
            } catch (error) {
                scope.stop();
                throw error;
            }
            if (wanted !== scope) return;
            source.value = target;
            shown?.stop();
            shown = scope;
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
