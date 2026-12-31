import { beatForm, beatPayload, pagePayload } from '../domain/beatsForm.ts';
import type { Beat, BeatForm, BeatsText } from '../domain/beatsForm.ts';
import { moveId } from '../domain/forms.ts';
import { createBeat, deleteBeat, deleteCover, loadBeats, orderBeats, savePage, updateBeat, uploadCover } from '../infrastructure/api/beats.ts';
import { imageUpload } from '../infrastructure/api/images.ts';

export function useBeats() {
    return {
        load: loadBeats,
        save: (beat: Beat | null | undefined, form: BeatForm) => (beat ? updateBeat(beat.id, beatPayload(form)) : createBeat(beatPayload(form))),
        remove: deleteBeat,
        show: (beat: Beat, visible: boolean) => updateBeat(beat.id, beatPayload({ ...beatForm(beat), visible })),
        move: (beats: Beat[], id: string, delta: number) => orderBeats(moveId(beats.map((beat) => beat.id), id, delta)),
        coverBody: imageUpload,
        uploadCover,
        removeCover: deleteCover,
        savePage: (form: BeatsText) => savePage(pagePayload(form)),
    };
}
