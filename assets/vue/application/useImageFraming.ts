import { reactive } from 'vue';
import { SLOTS, needsFraming } from '../domain/imageFraming.ts';
import { objectPosition } from '../domain/focusPoint.ts';
import { listFocuses, readFocus, saveFocus } from '../infrastructure/api/images.ts';
import type { Focus, ImageFocus } from '../domain/focusPoint.ts';
import type { SlotKind } from '../domain/imageFraming.ts';

const focuses = reactive<Record<string, Focus>>({});
let listed = false;

function remember({ id, x, y }: ImageFocus): Focus {
    const focus = { x, y };
    focuses[id] = focus;
    return focus;
}

function list(all: ImageFocus[]) {
    all.filter(({ id }) => !(id in focuses)).forEach(remember);
}

export function imageRatio(url: string) {
    return new Promise<number | null>((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image.naturalWidth / image.naturalHeight);
        image.onerror = () => resolve(null);
        image.src = url;
    });
}

export function useImageFocus() {
    return {
        position(id: string | null | undefined) {
            if (!id) return undefined;
            if (!listed) {
                listed = true;
                listFocuses().then(list, () => {});
            }
            return focuses[id] ? objectPosition(focuses[id]) : undefined;
        },
        load: async (id: string) => remember(await readFocus(id)),
        save: async (id: string, focus: Focus) => remember(await saveFocus(id, focus)),
    };
}

export function useImageFraming(kind: SlotKind, urlOf: (id: string) => string) {
    const state = reactive<{ kind: SlotKind; open: boolean; imageId: string | null }>({ kind, open: false, imageId: null });
    function adjust(id: string) {
        state.imageId = id;
        state.open = true;
    }
    return {
        state,
        adjust,
        async uploaded(id: string | null | undefined) {
            if (id && needsFraming(SLOTS[kind], await imageRatio(urlOf(id)))) adjust(id);
        },
    };
}
