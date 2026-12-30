import { useApi } from '../useApi.js';

const { load, post } = useApi();
const ORDERS = '/api/admin/orders';

export function ordersUrl({ status, year }) {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (year) params.set('year', year);
    const query = params.toString();
    return query ? `${ORDERS}?${query}` : ORDERS;
}

export const exportUrl = (year) => `${ORDERS}/export?year=${year}`;
export const licenceUrl = (id) => `${ORDERS}/${id}/licence`;
export const invoiceUrl = (id) => `${ORDERS}/${id}/invoice`;
export const creditNoteUrl = (id, creditNoteId) => `${ORDERS}/${id}/credit-notes/${creditNoteId}`;

export const loadOrders = (filters, target) => load(ordersUrl(filters), target);
export const loadTotals = (year, target) => load(`${ORDERS}/totals?year=${year}`, target);
export const loadOrder = (id, target) => load(`${ORDERS}/${id}`, target);
export const refundOrder = (id, refund) => post(`${ORDERS}/${id}/refunds`, refund);
export const resendConfirmation = (id) => post(`${ORDERS}/${id}/resend`);
export const resendAcknowledgement = (id) => post(`${ORDERS}/${id}/withdrawal/resend`);
