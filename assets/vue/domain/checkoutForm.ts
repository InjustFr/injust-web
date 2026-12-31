import { EMAIL, failure, length } from './siteForms.ts';
import type { Cents } from './cents.ts';
import type { FailureLabels } from './siteForms.ts';

export { failure };

export type ProductType = 'lesson' | 'production' | 'beat';
export type ConsentKind = 'terms' | 'early-start' | 'pro-rata' | 'digital-waiver' | 'licence';
export type CheckoutFields = { email: string; consents: string[] };
export type CheckoutProduct = {
    productType: ProductType;
    productId: string;
    locale: string;
    priceCents: Cents;
    cgvVersion: number;
    tierId?: string | null;
    licenceVersion?: number | null;
};
export type CheckoutPayload = {
    productType: ProductType;
    productId: string;
    locale: string;
    email: string;
    consents: ConsentKind[];
    priceCents: Cents;
    cgvVersion: number;
    tierId?: string;
    licenceVersion?: number | null;
};
export type CheckoutSession = { url?: string };

const SERVICE: ConsentKind[] = ['terms', 'early-start', 'pro-rata'];

const CONSENTS: Record<ProductType, ConsentKind[]> = { lesson: SERVICE, production: SERVICE, beat: ['terms', 'digital-waiver', 'licence'] };

const EMAIL_MAX = 180;

export function requiredConsents(productType: ProductType): ConsentKind[] {
    return CONSENTS[productType] ?? [];
}

export function validEmail(email: string) {
    const trimmed = email.trim();

    return length(trimmed) <= EMAIL_MAX && EMAIL.test(trimmed);
}

export function ready(form: CheckoutFields, productType: ProductType) {
    const kinds = requiredConsents(productType);

    return kinds.length > 0 && validEmail(form.email) && kinds.every((kind) => form.consents.includes(kind));
}

export function checkoutPayload(form: CheckoutFields, product: CheckoutProduct): CheckoutPayload {
    return {
        productType: product.productType,
        productId: product.productId,
        locale: product.locale,
        email: form.email.trim(),
        consents: requiredConsents(product.productType).filter((kind) => form.consents.includes(kind)),
        priceCents: product.priceCents,
        cgvVersion: product.cgvVersion,
        ...(product.tierId ? { tierId: product.tierId, licenceVersion: product.licenceVersion } : {}),
    };
}

type CheckoutLink = { href: string; label: string };

export type CheckoutFormProps = {
    endpoint: string;
    product: CheckoutProduct;
    consents: { kind: ConsentKind; text: string }[];
    terms: CheckoutLink;
    licence: CheckoutLink | null;
    labels: FailureLabels & Record<'email' | 'emailHint' | 'emailInvalid' | 'required' | 'consents' | 'submit' | 'submitting' | 'incomplete', string>;
};
