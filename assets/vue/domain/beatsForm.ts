import { centsToEuros, eurosToCents, optionalInt, pair, trimmed } from './forms.ts';
import type { LocalizedText, Price, PricePayload } from './cents.ts';

export type Deliverable = 'mp3' | 'wav' | 'stems';
export type FileSlot = 'preview' | Deliverable;
export type Cap = 'streamCap' | 'copyCap' | 'videoCap';
export type BeatFile = { originalName: string; size: number };
export type BeatPreview = BeatFile & { id: string };

export type Beat = {
    id: string;
    title: string;
    slug: string;
    bpm: number;
    key: string;
    keyLabel: string;
    tags: string[];
    cover: string | null;
    preview: BeatPreview | null;
    files: Record<Deliverable, BeatFile | null>;
    visible: boolean;
    soldExclusivelyAt: string | null;
    listed: boolean;
    position: number;
};

export type LicenceTier = {
    id: string;
    name: LocalizedText;
    price: Price;
    summary: LocalizedText;
    deliverables: Deliverable[];
    exclusive: boolean;
    streamCap: number | null;
    copyCap: number | null;
    videoCap: number | null;
    position: number;
};

export type BeatsText = { intro: LocalizedText; faq: LocalizedText };
export type BeatsAdmin = { page: BeatsText; beats: Beat[]; tiers: LicenceTier[] };

export type BeatForm = { title: string; slug: string; bpm: number | string; key: string; tags: string; visible: boolean };

export type TierForm = {
    name: LocalizedText;
    summary: LocalizedText;
    price: string;
    deliverables: Deliverable[];
    exclusive: boolean;
    streamCap: number | string;
    copyCap: number | string;
    videoCap: number | string;
};

const MB = 1024 * 1024;

export const KEYS = ['c', 'c-sharp', 'd', 'd-sharp', 'e', 'f', 'f-sharp', 'g', 'g-sharp', 'a', 'a-sharp', 'b'].flatMap((note) => [`${note}-major`, `${note}-minor`]);
export const DELIVERABLES: Deliverable[] = ['mp3', 'wav', 'stems'];
export const FILE_SLOTS: FileSlot[] = ['preview', 'mp3', 'wav', 'stems'];
export const FILE_LIMITS: Record<FileSlot, number> = { preview: 20 * MB, mp3: 50 * MB, wav: 500 * MB, stems: 2048 * MB };
export const FILE_ACCEPT = {
    preview: 'audio/mpeg,.mp3',
    mp3: 'audio/mpeg,.mp3',
    wav: 'audio/wav,audio/x-wav,.wav',
    stems: 'application/zip,.zip',
};
export const CAPS: Cap[] = ['streamCap', 'copyCap', 'videoCap'];

export const keyLabel = (key: string) => {
    const label = key.replace('-sharp', '#').replace('-', ' ');
    return label.charAt(0).toUpperCase() + label.slice(1);
};

export const parseTags = (text: string) => [...new Set(text.split(',').map((tag) => tag.trim().toLowerCase()).filter((tag) => tag !== ''))];

export const beatForm = (beat: Beat | null | undefined): BeatForm => beat
    ? { title: beat.title, slug: beat.slug, bpm: beat.bpm, key: beat.key, tags: beat.tags.join(', '), visible: beat.visible }
    : { title: '', slug: '', bpm: '', key: 'a-minor', tags: '', visible: false };

export const beatPayload = (form: BeatForm) => ({
    title: form.title.trim(),
    slug: String(form.slug).trim() === '' ? null : form.slug.trim(),
    bpm: optionalInt(form.bpm),
    key: form.key,
    tags: parseTags(form.tags),
    visible: form.visible,
});

export const tierForm = (tier: LicenceTier | null | undefined): TierForm => tier
    ? {
        name: pair(tier.name),
        summary: pair(tier.summary),
        price: centsToEuros(tier.price.cents),
        deliverables: [...tier.deliverables],
        exclusive: tier.exclusive,
        streamCap: tier.streamCap ?? '',
        copyCap: tier.copyCap ?? '',
        videoCap: tier.videoCap ?? '',
    }
    : { name: { fr: '', en: '' }, summary: { fr: '', en: '' }, price: '', deliverables: ['mp3'], exclusive: false, streamCap: '', copyCap: '', videoCap: '' };

export const tierPayload = (form: TierForm) => ({
    name: trimmed(form.name),
    summary: trimmed(form.summary),
    price: { cents: eurosToCents(form.price) } satisfies PricePayload,
    deliverables: DELIVERABLES.filter((deliverable) => form.deliverables.includes(deliverable)),
    exclusive: form.exclusive,
    streamCap: optionalInt(form.streamCap),
    copyCap: optionalInt(form.copyCap),
    videoCap: optionalInt(form.videoCap),
});

export const capsOf = (tier: Pick<LicenceTier, Cap>) => CAPS.flatMap((cap): [Cap, number][] => {
    const count = tier[cap];
    return count === null ? [] : [[cap, count]];
});

export const pageForm = (page: BeatsText): BeatsText => ({ intro: pair(page.intro), faq: pair(page.faq) });

export const pagePayload = (form: BeatsText): BeatsText => ({ intro: trimmed(form.intro), faq: trimmed(form.faq) });

export const slotFile = (beat: Pick<Beat, 'preview' | 'files'>, slot: FileSlot): BeatFile | null => slot === 'preview' ? beat.preview : beat.files[slot];

export const fileChips = (beat: Pick<Beat, 'preview' | 'files'>) => FILE_SLOTS.map((slot) => ({ slot, present: slotFile(beat, slot) !== null }));

export const exceedsLimit = (slot: FileSlot, file: { size: number }) => file.size > FILE_LIMITS[slot];
