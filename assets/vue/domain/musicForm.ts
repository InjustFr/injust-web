import { normalizeUpc } from './forms.ts';
import type { LocalizedText } from './cents.ts';

export const RELEASE_TYPES = ['single', 'ep', 'album'] as const;
export const PLATFORMS = ['spotify', 'apple-music', 'deezer', 'youtube-music', 'youtube', 'bandcamp', 'tidal', 'amazon-music', 'soundcloud', 'other'] as const;
export const NETWORKS = ['instagram', 'tiktok', 'youtube', 'spotify', 'facebook', 'bandcamp', 'soundcloud', 'linktree', 'x', 'threads', 'other'] as const;

export type ReleaseType = (typeof RELEASE_TYPES)[number];
export type Platform = (typeof PLATFORMS)[number];
export type Network = (typeof NETWORKS)[number];

export type LinkSource = 'manual' | 'auto' | 'search';
export type Finder = { platform: Platform; configured: boolean };
export type Track = { position: number; title: string; durationSeconds: number | null };
export type PlatformLink = { platform: Platform; url: string; source: LinkSource };
export type SpotifyEmbed = { kind: string; id: string; url: string; embedUrl: string };

export type Release = {
    id: string;
    title: string;
    slug: string;
    type: ReleaseType;
    releaseDate: string;
    releaseAt: string;
    upcoming: boolean;
    cover: string | null;
    description: LocalizedText;
    tracks: Track[];
    links: PlatformLink[];
    smartLinkUrl: string | null;
    spotifyEmbed: SpotifyEmbed | null;
    featured: boolean;
    position: number;
    upc: string | null;
    linksCheckedAt: string | null;
    hiddenPlatforms: Platform[];
    clicks: Partial<Record<Platform, number>>;
    listenUrl: string;
};

export type Video = { id: string; youtubeId: string; title: string; thumbnail: string | null; position: number; embedUrl: string; watchUrl: string };
export type SocialLink = { id: string; network: Network; url: string; label: string | null; position: number };
export type MusicText = { tagline: LocalizedText; manifesto: LocalizedText; bio: LocalizedText; hooks: string[]; portrait: string | null };
export type MusicAdmin = { releases: Release[]; videos: Video[]; text: MusicText; socialLinks: SocialLink[]; finders: Finder[] };

export type ReleaseForm = {
    title: string;
    slug: string;
    type: ReleaseType;
    releaseDate: string;
    description: LocalizedText;
    tracks: { title: string; duration: string }[];
    links: { platform: Platform; url: string }[];
    upc: string;
    smartLinkUrl: string;
    spotifyUrl: string;
};

export type TextForm = { tagline: LocalizedText; manifesto: LocalizedText; bio: LocalizedText; hooks: string };

const DURATION = /^(\d{1,3}):([0-5]\d)$/;
const TRACK_LINE = /^(?:\d+\s*[.)-]\s+)?(.*?)(?:\s+\(?(\d{1,3}:[0-5]\d)\)?)?$/;

export function parseDuration(value: string | number) {
    const match = DURATION.exec(String(value).trim());
    if (!match) return null;
    return Number(match[1]) * 60 + Number(match[2]) || null;
}

export function formatDuration(seconds: number | null) {
    if (!seconds) return '';
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function parseTracks(text: string) {
    return text
        .split('\n')
        .map((line) => TRACK_LINE.exec(line.trim()))
        .map((match) => ({ title: (match?.[1] ?? '').trim(), duration: match?.[2] ?? '' }))
        .filter((track) => track.title !== '');
}

const orNull = (value: string) => value.trim() === '' ? null : value.trim();

type ReleaseSource = Pick<Release, 'title' | 'slug' | 'releaseDate' | 'description' | 'tracks' | 'links' | 'upc' | 'smartLinkUrl' | 'spotifyEmbed' | 'type'>;

const NEW_RELEASE: ReleaseSource = {
    title: '', slug: '', type: 'single', releaseDate: '', description: { fr: '', en: '' },
    tracks: [], links: [], upc: null, smartLinkUrl: null, spotifyEmbed: null,
};

export function releaseForm(release?: ReleaseSource | null): ReleaseForm {
    const source = release ?? NEW_RELEASE;
    return {
        title: source.title,
        slug: source.slug,
        type: source.type,
        releaseDate: source.releaseDate,
        description: { fr: source.description.fr, en: source.description.en },
        tracks: source.tracks.map((track) => ({ title: track.title, duration: formatDuration(track.durationSeconds) })),
        links: source.links.filter((link) => link.source === 'manual').map((link) => ({ platform: link.platform, url: link.url })),
        upc: source.upc ?? '',
        smartLinkUrl: source.smartLinkUrl ?? '',
        spotifyUrl: source.spotifyEmbed?.url ?? '',
    };
}

export function releasePayload(form: ReleaseForm) {
    return {
        title: form.title.trim(),
        slug: orNull(form.slug),
        type: form.type,
        releaseDate: form.releaseDate,
        description: { ...form.description },
        tracks: form.tracks
            .filter((track) => track.title.trim() !== '')
            .map((track) => ({ title: track.title.trim(), durationSeconds: parseDuration(track.duration) })),
        links: form.links
            .filter((link) => link.url.trim() !== '')
            .map((link) => ({ platform: link.platform, url: link.url.trim() })),
        upc: orNull(normalizeUpc(form.upc)),
        smartLinkUrl: orNull(form.smartLinkUrl),
        spotifyUrl: orNull(form.spotifyUrl),
    };
}

export function hooksText(hooks: string[]) {
    return hooks.join('\n');
}

export function hooksPayload(text: string) {
    return text.split('\n').map((line) => line.trim()).filter((line) => line !== '');
}

export function textForm(text: Omit<MusicText, 'portrait'>): TextForm {
    return {
        tagline: { ...text.tagline },
        manifesto: { ...text.manifesto },
        bio: { ...text.bio },
        hooks: hooksText(text.hooks),
    };
}

export function textPayload(form: TextForm) {
    return { tagline: { ...form.tagline }, manifesto: { ...form.manifesto }, bio: { ...form.bio }, hooks: hooksPayload(form.hooks) };
}
