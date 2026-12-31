export function spotifyEmbedUrl({ kind, id }: { kind: string; id: string }) {
    return `https://open.spotify.com/embed/${encodeURIComponent(kind)}/${encodeURIComponent(id)}?theme=0`;
}

export function youtubeEmbedUrl(id: string) {
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
}

export type SpotifyPlayerProps = { kind: string; id: string; title: string; load: string; notice: string };

export type VideoFacadeProps = { youtubeId: string; title: string; thumbnail: string | null; play: string };
