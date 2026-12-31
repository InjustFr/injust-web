const TOLERANCE = 0.02;

export type SlotKind = 'hero' | 'cover' | 'portrait';
export type Slot = { always: boolean; frames: { key: string; ratio: number }[] };

export const SLOTS: Readonly<Record<SlotKind, Slot>> = Object.freeze({
    hero: { always: true, frames: [{ key: 'phone', ratio: 1 }, { key: 'desktop', ratio: 16 / 9 }] },
    cover: { always: false, frames: [{ key: 'square', ratio: 1 }] },
    portrait: { always: false, frames: [{ key: 'portrait', ratio: 4 / 5 }] },
});

export function ratioMismatch(imageRatio: number, slotRatio: number) {
    return Math.abs(imageRatio - slotRatio) / slotRatio > TOLERANCE;
}

export function needsFraming(slot: Slot, imageRatio: number | null) {
    return slot.always || (imageRatio !== null && slot.frames.some((frame) => ratioMismatch(imageRatio, frame.ratio)));
}
