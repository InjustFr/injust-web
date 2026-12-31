import type { Deliverable } from './beatsForm.ts';
import type { Cents } from './cents.ts';
import type { TierColumn } from './licencePicker.ts';

export type PlayerState = Readonly<{ current: string | null; playing: boolean }>;
export type PlayerEvent =
    | { type: 'toggle'; id: string }
    | { type: 'pause' | 'play' }
    | { type: 'ended' | 'next'; queue: string[] };
export type Sort = Readonly<{ by: string; direction: 'ascending' | 'descending' }>;
export type BeatFilter = { tags: string[]; key: string; min: number | string | null; max: number | string | null };
export type FilterableBeat = { tags: string[]; key: string; bpm: number };
export type SortableBeat = { bpm: number; title: string };

export const idle: PlayerState = Object.freeze({ current: null, playing: false });

const catalogue: Sort = Object.freeze({ by: 'position', direction: 'ascending' });

function bound(value: number | string | null) {
    if (value === '' || value === null) {
        return null;
    }
    const number = Number(value);

    return Number.isFinite(number) ? number : null;
}

export function filterBeats<T extends FilterableBeat>(rows: T[], filter: BeatFilter): T[] {
    const min = bound(filter.min);
    const max = bound(filter.max);

    return rows.filter((row) => filter.tags.every((tag) => row.tags.includes(tag))
        && (filter.key === '' || row.key === filter.key)
        && (min === null || row.bpm >= min)
        && (max === null || row.bpm <= max));
}

const compare: Record<string, (a: SortableBeat, b: SortableBeat) => number> = {
    bpm: (a, b) => a.bpm - b.bpm,
    title: (a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }),
};

export function sortBeats<T extends SortableBeat>(rows: T[], sort: Sort): T[] {
    const order = compare[sort.by];
    if (!order) {
        return [...rows];
    }
    const sign = sort.direction === 'descending' ? -1 : 1;

    return [...rows].sort((a, b) => sign * order(a, b));
}

export function nextSort(sort: Sort, by: string): Sort {
    if (sort.by !== by) {
        return { by, direction: 'ascending' };
    }

    return sort.direction === 'ascending' ? { by, direction: 'descending' } : catalogue;
}

export function formatDuration(seconds: number) {
    const whole = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;

    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function formatBpm(bpm: number) {
    return `${Math.round(bpm)} BPM`;
}

export function progress(time: number, duration: number) {
    if (!Number.isFinite(duration) || duration <= 0) {
        return 0;
    }

    return Math.min(1, Math.max(0, time / duration));
}

function next(state: PlayerState, queue: string[]): PlayerState {
    const index = queue.indexOf(state.current ?? '');
    if (index === -1 || index === queue.length - 1) {
        return idle;
    }

    return { current: queue[index + 1] ?? null, playing: true };
}

export function player(state: PlayerState, event: PlayerEvent): PlayerState {
    switch (event.type) {
        case 'toggle':
            return { current: event.id, playing: state.current !== event.id || !state.playing };
        case 'pause':
            return { ...state, playing: false };
        case 'play':
            return state.current === null ? state : { ...state, playing: true };
        case 'ended':
        case 'next':
            return next(state, event.queue);
        default:
            return state;
    }
}

export type BeatRow = {
    id: string;
    slug: string;
    title: string;
    bpm: number;
    key: string;
    keyLabel: string;
    tags: string[];
    cover: string | null;
    coverClass: string;
    preview: string | null;
    price: string | null;
    cents: Cents | null;
    licences: Record<string, string | null> | never[];
    buy: string | null;
};

export type BeatTableLabels = {
    caption: string;
    columns: Record<'play' | 'cover' | 'title' | 'bpm' | 'key' | 'tags' | 'price' | 'action', string>;
    sort: string;
    play: string;
    onRequest: string;
    contact: string;
    buy: string;
    picker: Record<'locale' | 'title' | 'close' | 'unavailable' | 'files' | 'streams' | 'copies' | 'videos' | 'exclusive' | 'unlimited' | 'compare', string> & { deliverables: Record<Deliverable, string> };
    filters: Record<'label' | 'tags' | 'key' | 'anyKey' | 'bpm' | 'min' | 'max' | 'reset', string>;
    counts: string[];
    none: string;
};

export type BeatTableProps = {
    rows: BeatRow[];
    tags: string[];
    keys: { value: string; label: string }[];
    bounds: { min: number; max: number };
    filter: BeatFilter;
    contact: string;
    checkout: boolean;
    tiers: TierColumn[];
    labels: BeatTableLabels;
};
