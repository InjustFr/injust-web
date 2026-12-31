export type Cents = number & { readonly __brand: 'cents' };

export type LocalizedText = { fr: string; en: string };

export type Price = { cents: Cents };

export const cents = (value: number): Cents => value as Cents;
export type PricePayload = { cents: Cents | null };
