import { centsToEuros, eurosToCents, optionalInt, pair, trimmed } from './forms.ts';
import { type LocalizedText, type Price, type PricePayload, cents } from './cents.ts';

export type ServiceKind = 'mix' | 'master' | 'mix-master' | 'production' | 'arrangement' | 'recording' | 'other';
export type Pricing = 'fixed' | 'quote';

export type ProductionService = {
    id: string;
    kind: ServiceKind;
    title: LocalizedText;
    description: LocalizedText;
    pricing: Pricing;
    price: Price;
    deliveryDays: number | null;
    revisions: number | null;
    position: number;
};

export type PortfolioItem = {
    id: string;
    title: string;
    artist: string;
    roles: ServiceKind[];
    year: number | null;
    cover: string | null;
    url: string | null;
    position: number;
};

export type ProductionText = { intro: LocalizedText; process: LocalizedText; faq: LocalizedText };
export type ProductionAdmin = { page: ProductionText; services: ProductionService[]; portfolio: PortfolioItem[] };

export type ServiceForm = {
    kind: ServiceKind;
    title: LocalizedText;
    description: LocalizedText;
    pricing: Pricing;
    price: string;
    deliveryDays: number | string;
    revisions: number | string;
};

export type PortfolioForm = { title: string; artist: string; roles: ServiceKind[]; year: number | string; url: string };

export const KINDS: ServiceKind[] = ['mix', 'master', 'mix-master', 'production', 'arrangement', 'recording', 'other'];
export const PRICINGS: Pricing[] = ['fixed', 'quote'];

export function serviceForm(service?: ProductionService | null): ServiceForm {
    if (!service) {
        return { kind: 'mix', title: { fr: '', en: '' }, description: { fr: '', en: '' }, pricing: 'fixed', price: '', deliveryDays: '', revisions: '' };
    }
    return {
        kind: service.kind,
        title: pair(service.title),
        description: pair(service.description),
        pricing: service.pricing,
        price: centsToEuros(service.price.cents),
        deliveryDays: service.deliveryDays ?? '',
        revisions: service.revisions ?? '',
    };
}

export function servicePayload(form: ServiceForm) {
    const blankQuote = form.pricing === 'quote' && form.price.trim() === '';
    return {
        kind: form.kind,
        title: trimmed(form.title),
        description: trimmed(form.description),
        pricing: form.pricing,
        price: { cents: blankQuote ? cents(0) : eurosToCents(form.price) } satisfies PricePayload,
        deliveryDays: optionalInt(form.deliveryDays),
        revisions: optionalInt(form.revisions),
    };
}

export const portfolioForm = (item?: PortfolioItem | null): PortfolioForm => item
    ? { title: item.title, artist: item.artist, roles: [...item.roles], year: item.year ?? '', url: item.url ?? '' }
    : { title: '', artist: '', roles: [], year: '', url: '' };

export const portfolioPayload = (form: PortfolioForm) => ({
    title: form.title.trim(),
    artist: form.artist.trim(),
    roles: form.roles,
    year: optionalInt(form.year),
    url: form.url.trim() === '' ? null : form.url.trim(),
});

export const pageForm = (page: ProductionText): ProductionText => ({ intro: pair(page.intro), process: pair(page.process), faq: pair(page.faq) });

export const pagePayload = (form: ProductionText): ProductionText => ({ intro: trimmed(form.intro), process: trimmed(form.process), faq: trimmed(form.faq) });
