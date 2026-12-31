import { ref } from 'vue';
import { idle, isBusy, reduce } from '../domain/uploadState.ts';
import type { UploadEvent } from '../domain/uploadState.ts';
import { errorText } from './errorText.ts';
import { UploadCancelled, sendFile } from '../infrastructure/sendFile.ts';

export function useFileUpload(url: string, { onDone }: { onDone: () => unknown }) {
    const state = ref(idle());
    let current: ReturnType<typeof sendFile> | null = null;
    const dispatch = (event: UploadEvent) => { state.value = reduce(state.value, event); };

    async function start(file: Blob) {
        if (isBusy(state.value)) return false;
        dispatch({ type: 'start' });
        current = sendFile(url, file, (loaded, total) => dispatch({ type: 'progress', loaded, total }));
        try {
            await current.promise;
        } catch (error) {
            dispatch(error instanceof UploadCancelled ? { type: 'cancel' } : { type: 'fail', error: errorText(error) });
            return false;
        }
        dispatch({ type: 'done' });
        await onDone();
        return true;
    }

    const cancel = () => current?.abort();
    const reset = () => dispatch({ type: 'reset' });

    return { state, start, cancel, reset };
}
