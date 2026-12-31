export function imageUrl(ulid: string): string;
export function imageUrl(ulid: string | null | undefined): string | null;
export function imageUrl(ulid: string | null | undefined): string | null {
    return ulid ? `/media/images/${ulid}.webp` : null;
}
