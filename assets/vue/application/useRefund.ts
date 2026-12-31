import { ref } from 'vue';
import { useToast } from './useToast.ts';
import { refundOrder } from '../infrastructure/api/orders.ts';
import type { Refund } from '../domain/ordersView.ts';

export function useRefund() {
    const toast = useToast();
    const sending = ref(false);
    async function refund(orderId: string, payload: Refund, successMessage?: string) {
        if (sending.value) return false;
        sending.value = true;
        const sent = await toast.attempt(() => refundOrder(orderId, payload), successMessage);
        sending.value = false;
        return sent;
    }
    return { sending, refund };
}
