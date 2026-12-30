import { ref } from 'vue';
import { creditNoteUrl, invoiceUrl, licenceUrl, loadOrder, resendAcknowledgement, resendConfirmation } from '../infrastructure/api/orders.js';

export function useOrder(summary) {
    const detail = ref(summary);
    loadOrder(summary.id, detail).catch(() => {});
    return { detail, licenceUrl, invoiceUrl, creditNoteUrl, resendConfirmation, resendAcknowledgement };
}
