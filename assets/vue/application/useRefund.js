import { ref } from 'vue';
import { useToast } from './useToast.js';
import { refundOrder } from '../infrastructure/api/orders.js';

export function useRefund() {
    const toast = useToast();
    const sending = ref(false);
    async function refund(orderId, payload, successMessage) {
        if (sending.value) return false;
        sending.value = true;
        const sent = await toast.attempt(() => refundOrder(orderId, payload), successMessage);
        sending.value = false;
        return sent;
    }
    return { sending, refund };
}
