import { computed, reactive, ref } from 'vue';
import { imageUrl } from '../domain/imageUrl.ts';
import { parseTracks, releaseForm, releasePayload } from '../domain/musicForm.ts';
import type { Platform, Release } from '../domain/musicForm.ts';
import type { FinderStatus } from '../domain/releaseLinks.ts';
import { hiddenAfter, isValidUpc, normalizeUpc, reportKind } from '../domain/releaseLinks.ts';
import { t } from '../i18n/index.ts';
import { imageUpload } from '../infrastructure/api/images.ts';
import {
    createRelease, deleteCover, deleteRelease, featureRelease, hidePlatforms, orderReleases,
    refreshLinks, updateRelease, uploadCover,
} from '../infrastructure/api/music.ts';
import { useImageFraming } from './useImageFraming.ts';
import { mover, saving, useSubmit } from './useMusic.ts';
import { useToast } from './useToast.ts';

const moveRelease = mover('releases', orderReleases);

export function useReleases() {
    return {
        move: moveRelease,
        feature: (release: Release) => useToast().attempt(() => featureRelease(release.id, !release.featured)),
        remove: (id: string) => saving(() => deleteRelease(id)),
    };
}

export function useReleaseForm(release: () => Release | null | undefined) {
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

    const save = (onSaved: (id: string | null) => void) => submit(async () => {
        const id = release()?.id;
        const answer = await (id ? updateRelease(id, releasePayload(form)) : createRelease(releasePayload(form)));
        onSaved(answer?.id ?? null);
    });

    function upload(files: ArrayLike<Blob>) {
        const id = release()?.id ?? '';
        const body = imageUpload(files);
        return body ? saving(async () => framing.uploaded((await uploadCover(id, body)).cover)) : undefined;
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
        removeCover: () => saving(() => deleteCover(release()?.id ?? '')),
    };
}

export function useReleaseLinks(release: () => Release) {
    const toast = useToast();

    async function fetchLinks(id: string) {
        const answer = await refreshLinks(id);
        Object.entries(answer.report).forEach(([platform, status]: [string, FinderStatus]) => {
            toast[reportKind(status)](`${t(`admin.music.platforms.${platform}`)}: ${t(`admin.music.listen.report.${status}`)}`);
        });
    }

    return {
        refresh: () => toast.attempt(() => fetchLinks(release().id)),
        setHidden: (platform: Platform, hide: boolean) => toast.attempt(async () => {
            const { id, hiddenPlatforms } = release();
            await hidePlatforms(id, hiddenAfter(hiddenPlatforms, platform, hide));
            if (!hide) await fetchLinks(id);
        }),
    };
}
