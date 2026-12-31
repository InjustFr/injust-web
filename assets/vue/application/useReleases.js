import { computed, reactive, ref } from 'vue';
import { imageUrl } from '../domain/imageUrl.js';
import { parseTracks, releaseForm, releasePayload } from '../domain/musicForm.js';
import { hiddenAfter, isValidUpc, normalizeUpc, reportKind } from '../domain/releaseLinks.js';
import { t } from '../i18n/index.js';
import { imageUpload } from '../infrastructure/api/images.js';
import {
    createRelease, deleteCover, deleteRelease, featureRelease, hidePlatforms, orderReleases,
    refreshLinks, updateRelease, uploadCover,
} from '../infrastructure/api/music.js';
import { useImageFraming } from './useImageFraming.js';
import { mover, saving, useSubmit } from './useMusic.js';
import { useToast } from './useToast.js';

const moveRelease = mover('releases', orderReleases);

export function useReleases() {
    return {
        move: moveRelease,
        feature: (release) => useToast().attempt(() => featureRelease(release.id, !release.featured)),
        remove: (id) => saving(() => deleteRelease(id)),
    };
}

export function useReleaseForm(release) {
    const framing = useImageFraming('cover', imageUrl);
    const form = reactive(releaseForm(null));
    const paste = ref('');
    const upcError = computed(() => form.upc.trim() !== '' && !isValidUpc(normalizeUpc(form.upc)) ? t('admin.music.releases.upcInvalid') : null);
    const { errors, saving: busy, submit } = useSubmit();

    function reset() {
        errors.value = {};
        paste.value = '';
        Object.assign(form, releaseForm(release()));
    }

    function fillTracks() {
        form.tracks = parseTracks(paste.value);
        paste.value = '';
    }

    const save = (onSaved) => submit(async () => {
        const id = release()?.id;
        const answer = await (id ? updateRelease(id, releasePayload(form)) : createRelease(releasePayload(form)));
        onSaved(answer?.id ?? null);
    });

    function upload(files) {
        const { id } = release();
        const body = imageUpload(files);
        if (body) return saving(async () => framing.uploaded((await uploadCover(id, body)).cover));
    }

    return {
        form,
        errors,
        saving: busy,
        paste,
        upcError,
        framing,
        reset,
        fillTracks,
        save,
        upload,
        removeCover: () => saving(() => deleteCover(release().id)),
    };
}

export function useReleaseLinks(release) {
    const toast = useToast();

    async function fetchLinks(id) {
        const answer = await refreshLinks(id);
        Object.entries(answer.report).forEach(([platform, status]) => {
            toast[reportKind(status)](`${t(`admin.music.platforms.${platform}`)}: ${t(`admin.music.listen.report.${status}`)}`);
        });
    }

    return {
        refresh: () => toast.attempt(() => fetchLinks(release().id)),
        setHidden: (platform, hide) => toast.attempt(async () => {
            const { id, hiddenPlatforms } = release();
            await hidePlatforms(id, hiddenAfter(hiddenPlatforms, platform, hide));
            if (!hide) await fetchLinks(id);
        }),
    };
}
