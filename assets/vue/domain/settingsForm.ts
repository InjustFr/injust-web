import type { LocalizedText } from './cents.ts';

export type LegalKind = 'mentions' | 'privacy' | 'cgv-lessons' | 'cgv-production' | 'cgv-beats' | 'licence';
export type Section = 'lessons' | 'production' | 'beats';
export type SiteImage = 'logo' | 'hero';
export type VatMentions = { consumer: string; euBusiness: string; nonEuBusiness: string };
export type LegalDocument = { kind: LegalKind; body: LocalizedText; version: number; updatedAt: string };

export type IdentityForm = {
    name: string;
    businessForm: string;
    siren: string;
    address: string;
    email: string;
    phone: string;
    publicationDirector: string;
    mediatorName: string;
    mediatorUrl: string;
    hostName: string;
    hostAddress: string;
    hostPhone: string;
    vatNumber: string;
};

export type LegalIdentity = IdentityForm & { complete: boolean };

export type Settings = {
    sections: Record<Section, boolean>;
    onlineCheckout: boolean;
    contactEmail: string;
    bookingUrl: string | null;
    legal: LegalIdentity;
    vatMentions: VatMentions;
    seoTitle: LocalizedText;
    seoDescription: LocalizedText;
    logoImage: string | null;
    heroImage: string | null;
    searchIndexing: boolean;
    googleSiteVerification: string;
};

export type GeneralForm = {
    contactEmail: string;
    bookingUrl: string;
    vatMentions: VatMentions;
    seoTitle: LocalizedText;
    seoDescription: LocalizedText;
    searchIndexing: boolean;
    googleSiteVerification: string;
};

export const LEGAL_KINDS: LegalKind[] = ['mentions', 'privacy', 'cgv-lessons', 'cgv-production', 'cgv-beats', 'licence'];

const IDENTITY_FIELDS: (keyof IdentityForm)[] = ['name', 'businessForm', 'siren', 'address', 'email', 'phone', 'publicationDirector', 'mediatorName', 'mediatorUrl', 'hostName', 'hostAddress', 'hostPhone', 'vatNumber'];

export function isSirenValid(value: string | number) {
    const digits = String(value).replace(/\s/g, '');
    if (!/^\d{9}$/.test(digits)) return false;
    const sum = [...digits].reduce((total, char, index) => {
        const digit = Number(char) * (index % 2 === 1 ? 2 : 1);
        return total + (digit > 9 ? digit - 9 : digit);
    }, 0);
    return sum % 10 === 0;
}

export function identityForm(legal: Partial<Record<keyof IdentityForm, string | null>>): IdentityForm {
    return Object.fromEntries(IDENTITY_FIELDS.map((field) => [field, legal[field] ?? (field === 'businessForm' ? 'EI' : '')])) as IdentityForm;
}

export function identityPayload(form: IdentityForm): IdentityForm {
    return Object.fromEntries(Object.entries(form).map(([field, value]) => [field, (value as string).trim()])) as IdentityForm;
}

export function generalForm(settings: Omit<GeneralForm, 'bookingUrl' | 'googleSiteVerification'> & { bookingUrl: string | null; googleSiteVerification: string | null }): GeneralForm {
    return {
        contactEmail: settings.contactEmail,
        bookingUrl: settings.bookingUrl ?? '',
        vatMentions: { ...settings.vatMentions },
        seoTitle: { ...settings.seoTitle },
        seoDescription: { ...settings.seoDescription },
        searchIndexing: settings.searchIndexing,
        googleSiteVerification: settings.googleSiteVerification ?? '',
    };
}

export function generalPayload(form: GeneralForm) {
    const bookingUrl = form.bookingUrl.trim();
    return { ...form, contactEmail: form.contactEmail.trim(), googleSiteVerification: form.googleSiteVerification.trim(), bookingUrl: bookingUrl === '' ? null : bookingUrl };
}

export function checkoutBlocked(settings: { onlineCheckout: boolean; legal: { complete: boolean } }) {
    return !settings.onlineCheckout && !settings.legal.complete;
}

export function legalPublicPath(kind: LegalKind, locale: string) {
    return `${locale === 'fr' ? '/fr' : ''}/legal/${kind}`;
}

export function legalDraft(document: Pick<LegalDocument, 'body'> | null | undefined): LocalizedText {
    return { fr: document?.body.fr ?? '', en: document?.body.en ?? '' };
}

export function legalDraftChanged(document: Pick<LegalDocument, 'body'> | null | undefined, draft: LocalizedText) {
    const saved = legalDraft(document);
    return saved.fr !== draft.fr || saved.en !== draft.en;
}

export function identityErrors(form: { siren: string; vatNumber?: string | null }) {
    const siren = form.siren.trim();
    const vat = (form.vatNumber ?? '').replace(/\s/g, '').toUpperCase();
    return {
        ...(siren === '' || isSirenValid(siren) ? {} : { siren: 'admin.settings.identity.sirenInvalid' }),
        ...(vat === '' || /^[A-Z]{2}[A-Z0-9]{2,12}$/.test(vat) ? {} : { vatNumber: 'admin.settings.identity.vatNumberInvalid' }),
    };
}
