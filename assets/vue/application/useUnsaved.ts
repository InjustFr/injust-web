import { getCurrentScope, onScopeDispose, ref } from 'vue';
import { sessionOver } from '../infrastructure/adminRequest.ts';

type Draft = { dirty: () => boolean; discard: () => void };

const drafts = new Set<Draft>();
const asking = ref(false);
let pending = () => {};

export function trackUnsaved(draft: Draft) {
    drafts.add(draft);
    if (getCurrentScope()) onScopeDispose(() => drafts.delete(draft));
}

const unsaved = () => (sessionOver() ? [] : [...drafts].filter((draft) => draft.dirty()));

export const hasUnsaved = () => unsaved().length > 0;

export function confirmLeave(move: () => unknown) {
    if (!hasUnsaved()) {
        move();
    } else if (!asking.value) {
        pending = move;
        asking.value = true;
    }
}

function discard() {
    unsaved().forEach((draft) => draft.discard());
    asking.value = false;
    pending();
}

export function useLeaveQuestion() {
    return { asking, discard, keep: () => { asking.value = false; } };
}
