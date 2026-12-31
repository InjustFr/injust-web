export function licenceOptions<T extends { id: string }>(beat: { licences: Record<string, string | undefined> }, tiers: T[]) {
    return tiers.map((tier) => ({ ...tier, url: beat.licences[tier.id] ?? null }));
}

export function capLabel(cap: number | null, locale: string, unlimited: string) {
    return cap === null ? unlimited : new Intl.NumberFormat(locale).format(cap);
}
