export function imageUrl(ulid) {
    return ulid ? `/media/images/${ulid}.webp` : null;
}
