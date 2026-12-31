import { eurosToCents } from './forms.ts';
import { type Cents, cents } from './cents.ts';
import type { Deliverable } from './beatsForm.ts';
import type { ConsentKind, ProductType } from './checkoutForm.ts';

export type OrderStatus = 'pending' | 'paid' | 'expired' | 'withdrawn' | 'refunded';
export type Consent = { kind: ConsentKind; text: string; acceptedAt: string };
export type Customer = { name: string; email: string; line1: string; line2: string; postalCode: string; city: string; country: string; state: string | null; company: string | null; vatId: string | null; cardCountry: string | null };
export type Withdrawal = { receivedAt: string; name: string | null; reason: string | null; acknowledgedAt: string | null };
export type CreditNote = { id: string; number: string; amountCents: Cents; issuedAt: string; reason: string | null };
export type OrderLicence = { beatTitle: string; tierName: string; exclusive: boolean; deliverables: Deliverable[] };
export type DownloadLink = { deliverable: string; url: string; expiresAt: string };

export type Order = {
    id: string;
    reference: string;
    productType: ProductType;
    productId: string;
    productLabel: string;
    productFormat: string | null;
    amountCents: Cents;
    locale: string;
    email: string;
    consents: Consent[];
    cgvVersion: number;
    status: OrderStatus;
    createdAt: string;
    paidAt: string | null;
    customer: Customer | null;
    invoiceNumber: string | null;
    confirmationSentAt: string | null;
    refundedCents: Cents;
    withdrawal: Withdrawal | null;
    creditNotes: CreditNote[];
    licence: OrderLicence | null;
    exclusiveConflictAt: string | null;
    downloads?: DownloadLink[];
};

export type CountryTotal = { country: string; productType: ProductType; amountCents: Cents; count: number };
export type Totals = {
    byCountryAndType: CountryTotal[];
    euConsumerDigitalCrossBorderCents: Cents;
    euConsumerOnlineLessonsCents: Cents;
    euDigitalThresholdCents: Cents;
};
export type OrderFilters = { status?: OrderStatus | ''; year?: number | string | null };
export type Refund = { amountCents: Cents; reason: string };

export const STATUSES: OrderStatus[] = ['pending', 'paid', 'expired', 'withdrawn', 'refunded'];

const WARNING_SHARE = 0.8;

export const yearOptions = (current: number, count = 5) => Array.from({ length: count }, (_, index) => current - index);

export function totalsTable(rows: Pick<CountryTotal, 'country' | 'productType' | 'amountCents'>[]) {
    const types = [...new Set(rows.map((row) => row.productType))].sort();
    const byCountry = new Map<string, { country: string; cells: Partial<Record<ProductType, Cents>>; total: Cents }>();
    const totals: Partial<Record<ProductType, Cents>> = {};
    let total = cents(0);
    for (const { country, productType, amountCents } of rows) {
        const line = byCountry.get(country) ?? { country, cells: {}, total: cents(0) };
        line.cells[productType] = cents((line.cells[productType] ?? 0) + amountCents);
        line.total = cents(line.total + amountCents);
        byCountry.set(country, line);
        totals[productType] = cents((totals[productType] ?? 0) + amountCents);
        total = cents(total + amountCents);
    }
    return { types, rows: [...byCountry.values()], totals, total };
}

export function thresholdProgress(amount: Cents, threshold: Cents) {
    const state = amount >= threshold ? 'crossed' : amount >= threshold * WARNING_SHARE ? 'warning' : 'ok';
    return { percent: Math.min(100, Math.floor((amount / threshold) * 100)), state };
}

export const remainingCents = (order: Pick<Order, 'amountCents' | 'refundedCents'>): Cents => cents(order.amountCents - order.refundedCents);

export const canRefund = (order: Pick<Order, 'status' | 'amountCents' | 'refundedCents'>) => (order.status === 'paid' || order.status === 'withdrawn') && remainingCents(order) > 0;

export const displayStatus = (order: Pick<Order, 'status' | 'refundedCents'>) => ((order.status === 'paid' || order.status === 'withdrawn') && order.refundedCents > 0 ? 'partiallyRefunded' : order.status);

export function proRataCents({ amountCents, remainingCents: remaining, mode, done = 0, total = 0, percent = -1 }: { amountCents: Cents; remainingCents: Cents; mode: string; done?: number; total?: number; percent?: number }): Cents {
    let share = 0;
    if (mode === 'sessions' && total > 0 && done >= 0 && done <= total) share = (total - done) / total;
    if (mode === 'percent' && percent >= 0 && percent <= 100) share = percent / 100;
    return cents(Math.min(remaining, Math.round(amountCents * share)));
}

export const REASON_MAX = 500;

export function refundPayload(euros: string | number, reason: string, remaining: Cents): Refund | null {
    const amountCents = eurosToCents(euros);
    return amountCents === null || amountCents <= 0 || amountCents > remaining ? null : { amountCents, reason: reason.trim() };
}

export const hasConflict = (order: Partial<Pick<Order, 'exclusiveConflictAt'>>) => Boolean(order.exclusiveConflictAt);
