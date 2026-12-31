import type { Deliverable } from './beatsForm.ts';

export type TierColumn = {
    id: string;
    name: string;
    price: string;
    deliverables: Deliverable[];
    streams: number | null;
    copies: number | null;
    videos: number | null;
    exclusive: boolean;
};

export function licenceOptions<T extends { id: string }>(beat: { licences: Record<string, string | null> | never[] }, tiers: T[]) {
    const links = beat.licences as Record<string, string | null>;

    return tiers.map((tier) => ({ ...tier, url: links[tier.id] ?? null }));
}

export function capLabel(cap: number | null, locale: string, unlimited: string) {
    return cap === null ? unlimited : new Intl.NumberFormat(locale).format(cap);
}
