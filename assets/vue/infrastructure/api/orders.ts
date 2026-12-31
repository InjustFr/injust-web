import { useApi } from '../useApi.ts';
import type { Order, OrderFilters, Refund, Totals } from '../../domain/ordersView.ts';

const { load, post } = useApi();
const ORDERS = '/api/admin/orders';

export function ordersUrl({ status, year }: OrderFilters) {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (year) params.set('year', String(year));
    const query = params.toString();
    return query ? `${ORDERS}?${query}` : ORDERS;
}

export const exportUrl = (year: number | string) => `${ORDERS}/export?year=${year}`;
export const licenceUrl = (id: string) => `${ORDERS}/${id}/licence`;
export const invoiceUrl = (id: string) => `${ORDERS}/${id}/invoice`;
export const creditNoteUrl = (id: string, creditNoteId: string) => `${ORDERS}/${id}/credit-notes/${creditNoteId}`;

export const loadOrders = (filters: OrderFilters, target: { value: Order[] | null }) => load<Order[]>(ordersUrl(filters), target);
export const loadTotals = (year: number | string, target: { value: Totals | null }) => load<Totals>(`${ORDERS}/totals?year=${year}`, target);
export const loadOrder = (id: string, target: { value: Order | null }) => load<Order>(`${ORDERS}/${id}`, target);
export const refundOrder = (id: string, refund: Refund) => post<{ refundId: string }>(`${ORDERS}/${id}/refunds`, refund);
export const resendConfirmation = (id: string) => post(`${ORDERS}/${id}/resend`);
export const resendAcknowledgement = (id: string) => post(`${ORDERS}/${id}/withdrawal/resend`);
