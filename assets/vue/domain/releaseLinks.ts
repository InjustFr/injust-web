import { normalizeUpc } from './forms.ts';
import type { Finder, LinkSource, Platform, PlatformLink, Release } from './musicForm.ts';

export { normalizeUpc };

export type FinderStatus = 'found' | 'notFound' | 'notConfigured' | 'failed';

export const PUBLIC_ORDER: Platform[] = ['spotify', 'apple-music', 'youtube-music', 'deezer', 'tidal', 'amazon-music', 'youtube', 'bandcamp', 'soundcloud', 'other'];

const ENV_KEYS: Partial<Record<Platform, string[]>> = { spotify: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET'], tidal: ['TIDAL_CLIENT_ID', 'TIDAL_CLIENT_SECRET'], 'youtube-music': ['YOUTUBE_API_KEY'], youtube: ['YOUTUBE_API_KEY'] };
const KINDS: Record<FinderStatus, 'success' | 'info' | 'error'> = { found: 'success', notFound: 'info', notConfigured: 'info', failed: 'error' };

export function isValidUpc(value: string) {
    if (!/^(\d{12}|\d{13})$/.test(value)) return false;
    const digits = [...value].map(Number);
    const check = digits.pop() ?? 0;
    const sum = digits.reverse().reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 3 : 1), 0);
    return (10 - (sum % 10)) % 10 === check;
}

export function linkRows(release: Pick<Release, 'links' | 'clicks' | 'hiddenPlatforms'>) {
    return PUBLIC_ORDER.map((platform) => {
        const links = release.links.filter((link) => link.platform === platform);
        const link: PlatformLink | undefined = links.find((item) => item.source === 'manual') ?? links[0];
        return {
            platform,
            url: link?.url ?? null,
            source: link?.source ?? null,
            clicks: release.clicks[platform] ?? 0,
            hidden: release.hiddenPlatforms.includes(platform),
        };
    });
}

export function hiddenAfter(hidden: Platform[], platform: Platform, hide: boolean): Platform[] {
    const rest = hidden.filter((item) => item !== platform);
    return hide ? [...rest, platform] : rest;
}

export const reportKind = (status: FinderStatus) => KINDS[status] ?? 'info';
export const missingFinders = (finders: Finder[]) => finders.filter((finder) => !finder.configured);
export const finderEnvKeys = (platform: Platform) => ENV_KEYS[platform] ?? [];
export const isFound = (source: LinkSource | null) => source === 'auto' || source === 'search';
export const sourceBadge = (source: LinkSource) => ({ label: `admin.music.listen.source.${source}`, hint: source === 'search' ? 'admin.music.listen.searchHint' : null });
