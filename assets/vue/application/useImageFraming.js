import { reactive } from 'vue';
import { SLOTS, needsFraming } from '../domain/imageFraming.js';
import { objectPosition } from '../domain/focusPoint.js';
import { listFocuses, readFocus, saveFocus } from '../infrastructure/api/images.js';

const focuses = reactive({});
let listed = false;

function remember({ id, x, y }) {
    focuses[id] = { x, y };
    return focuses[id];
}

function list(all) {
    all.filter(({ id }) => !(id in focuses)).forEach(remember);
}

export function imageRatio(url) {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image.naturalWidth / image.naturalHeight);
        image.onerror = () => resolve(null);
        image.src = url;
    });
}

export function useImageFocus() {
    return {
        position(id) {
            if (!id) return undefined;
            if (!listed) {
                listed = true;
                listFocuses().then(list, () => {});
            }
            return focuses[id] ? objectPosition(focuses[id]) : undefined;
        },
        load: async (id) => remember(await readFocus(id)),
        save: async (id, focus) => remember(await saveFocus(id, focus)),
    };
}

export function useImageFraming(kind, urlOf) {
    const state = reactive({ kind, open: false, imageId: null });
    function adjust(id) {
        state.imageId = id;
        state.open = true;
    }
    return {
        state,
        adjust,
        async uploaded(id) {
            if (id && needsFraming(SLOTS[kind], await imageRatio(urlOf(id)))) adjust(id);
        },
    };
}
