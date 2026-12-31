import { nextTick, reactive, toRaw, watch } from 'vue';
import { mergeUntouched } from '../domain/forms.js';

export function useDraft(source, build, identity = () => undefined) {
    const form = reactive(build(source()));

    watch(source, (next, previous) => {
        if (identity(next) === identity(previous)) mergeUntouched(form, build(previous), build(next));
        else Object.assign(form, build(next));
    });

    async function save(send) {
        const before = source();
        const sent = structuredClone(toRaw(form));
        const done = await send();
        await nextTick();
        const after = source();
        if (done && after !== before && identity(after) === identity(before)) mergeUntouched(form, sent, build(after));
        return done;
    }

    return { form, save };
}
