import { beatForm, beatPayload, pagePayload } from '../domain/beatsForm.js';
import { moveId } from '../domain/forms.js';
import { createBeat, deleteBeat, deleteCover, loadBeats, orderBeats, savePage, updateBeat, uploadCover } from '../infrastructure/api/beats.js';
import { imageUpload } from '../infrastructure/api/images.js';

export function useBeats() {
    return {
        load: loadBeats,
        save: (beat, form) => (beat ? updateBeat(beat.id, beatPayload(form)) : createBeat(beatPayload(form))),
        remove: deleteBeat,
        show: (beat, visible) => updateBeat(beat.id, beatPayload({ ...beatForm(beat), visible })),
        move: (beats, id, delta) => orderBeats(moveId(beats.map((beat) => beat.id), id, delta)),
        coverBody: imageUpload,
        uploadCover,
        removeCover: deleteCover,
        savePage: (form) => savePage(pagePayload(form)),
    };
}
