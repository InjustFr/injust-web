import { ref } from 'vue';
import { creditNoteUrl, invoiceUrl, licenceUrl, loadOrder, resendAcknowledgement, resendConfirmation } from '../infrastructure/api/orders.ts';
import type { Order } from '../domain/ordersView.ts';

export function useOrder(summary: Order) {
    const detail = ref<Order>(summary);
    loadOrder(summary.id, detail).catch(() => {});
    return { detail, licenceUrl, invoiceUrl, creditNoteUrl, resendConfirmation, resendAcknowledgement };
}
