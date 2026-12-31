import { FILE_LIMITS, exceedsLimit } from '../domain/beatsForm.js';
import { isBusy } from '../domain/uploadState.js';
import { i18n } from '../i18n/index.js';
import { formatSize } from '../i18n/size.js';
import { deleteFile, fileUrl, refreshAll } from '../infrastructure/api/beats.js';
import { useFileUpload } from './useFileUpload.js';
import { useToast } from './useToast.js';

export function useBeatFile(beatId, slot) {
    const toast = useToast();
    const { state, start, cancel, reset } = useFileUpload(fileUrl(beatId, slot), { onDone: refreshAll });

    function send(file) {
        if (!file || isBusy(state.value)) return;
        if (exceedsLimit(slot, file)) {
            toast.error(i18n.global.t('admin.beats.files.tooLarge', { name: file.name, size: formatSize(FILE_LIMITS[slot]) }));
            return;
        }
        start(file);
    }

    return { state, send, cancel, reset, remove: () => deleteFile(beatId, slot) };
}
