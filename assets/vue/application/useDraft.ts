import { nextTick, reactive, toRaw, watch } from 'vue';
import { mergeUntouched } from '../domain/forms.ts';
import { trackUnsaved } from './useUnsaved.ts';

export function useDraft<S, F extends object>(source: () => S, build: (value: S) => F, identity: (value: S) => unknown = () => undefined) {
    let base = build(source());
    const form = reactive(build(source())) as F;

    trackUnsaved({
        dirty: () => JSON.stringify(form) !== JSON.stringify(base),
        discard: () => { Object.assign(form, structuredClone(base)); },
    });

    watch(source, (next, previous) => {
        const saved = build(next);
        if (identity(next) === identity(previous)) mergeUntouched(form, base, saved);
        else Object.assign(form, saved);
        base = build(next);
    });

    async function save(send: () => unknown) {
        const before = source();
        const sent = structuredClone(toRaw(form));
        const done = await send();
        await nextTick();
        const after = source();
        if (done && after === before) base = sent;
        else if (done && identity(after) === identity(before)) mergeUntouched(form, sent, build(after));
        return done;
    }

    return { form, save };
}
