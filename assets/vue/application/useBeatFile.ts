import { FILE_LIMITS, exceedsLimit } from '../domain/beatsForm.ts';
import type { FileSlot } from '../domain/beatsForm.ts';
import { isBusy } from '../domain/uploadState.ts';
import { i18n } from '../i18n/index.ts';
import { formatSize } from '../i18n/size.ts';
import { deleteFile, fileUrl, refreshAll } from '../infrastructure/api/beats.ts';
import { useFileUpload } from './useFileUpload.ts';
import { useToast } from './useToast.ts';

export function useBeatFile(beatId: string, slot: FileSlot) {
    const toast = useToast();
    const { state, start, cancel, reset } = useFileUpload(fileUrl(beatId, slot), { onDone: refreshAll });

    function send(file: File | null | undefined) {
        if (!file || isBusy(state.value)) return;
        if (exceedsLimit(slot, file)) {
            toast.error(i18n.global.t('admin.beats.files.tooLarge', { name: file.name, size: formatSize(FILE_LIMITS[slot]) }));
            return;
        }
        start(file);
    }

    return { state, send, cancel, reset, remove: () => deleteFile(beatId, slot) };
}
