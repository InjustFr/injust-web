import { ref } from 'vue';
import { mergeUntouched, moveId } from '../domain/forms.ts';
import { imageUrl } from '../domain/imageUrl.ts';
import { textForm, textPayload } from '../domain/musicForm.ts';
import type { MusicAdmin, MusicText, Network } from '../domain/musicForm.ts';
import type { Ref } from 'vue';
import { t } from '../i18n/index.ts';
import { imageUpload } from '../infrastructure/api/images.ts';
import {
    createSocialLink, createVideo, deletePortrait, deleteSocialLink, deleteVideo, loadMusic,
    orderSocialLinks, orderVideos, saveText, uploadPortrait,
} from '../infrastructure/api/music.ts';
import { useDraft } from './useDraft.ts';
import { useImageFraming } from './useImageFraming.ts';
import { useToast } from './useToast.ts';
import { trackUnsaved } from './useUnsaved.ts';

let page: Ref<MusicAdmin | null> = ref(null);

export function useMusic() {
    page = ref<MusicAdmin | null>(null);
    return { music: page, loaded: loadMusic(page) };
}

export const saving = (action: () => unknown) => useToast().attempt(action, t('admin.music.saved'));

export function mover(list: 'releases' | 'videos' | 'socialLinks', send: (ids: string[]) => Promise<unknown>) {
    let queue: Promise<unknown> = Promise.resolve();
    return (id: string, delta: number) => {
        queue = queue.then(() => useToast().attempt(async () => {
            const items: { id: string }[] = page.value?.[list] ?? [];
            const ids = moveId(items.map((item) => item.id), id, delta);
            await send(ids);
            items.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
        }));
        return queue;
    };
}

export function useSubmit() {
    const errors = ref<Record<string, string>>({});
    const busy = ref(false);
    async function submit(action: () => unknown) {
        errors.value = {};
        busy.value = true;
        const done = await saving(async () => {
            try {
                await action();
            } catch (error) {
                errors.value = (error as { fieldErrors?: Record<string, string> }).fieldErrors ?? {};
                throw error;
            }
        });
        busy.value = false;
        return done;
    }
    return { errors, saving: busy, submit };
}

const moveVideo = mover('videos', orderVideos);
const moveSocialLink = mover('socialLinks', orderSocialLinks);

function useAddForm<T extends object>(blank: () => T, create: (form: T) => unknown) {
    const form = ref(blank()) as Ref<T>;
    const { errors, saving: busy, submit } = useSubmit();
    trackUnsaved({
        dirty: () => Object.entries(form.value).some(([key, value]) => key !== 'network' && value !== ''),
        discard: () => { form.value = blank(); },
    });
    async function add() {
        const sent = { ...form.value };
        if (await submit(() => create(sent))) mergeUntouched(form.value, sent, blank());
    }
    return { form, errors, saving: busy, add };
}

export function useVideos() {
    return {
        ...useAddForm(() => ({ url: '', title: '' }), ({ url, title }) => createVideo({ url: url.trim(), title: title.trim() })),
        move: moveVideo,
        remove: (id: string) => saving(() => deleteVideo(id)),
    };
}

export function useSocialLinks() {
    return {
        ...useAddForm(
            (): { network: Network; url: string; label: string } => ({ network: 'instagram', url: '', label: '' }),
            ({ network, url, label }) => createSocialLink({ network, url: url.trim(), label: label.trim() || null }),
        ),
        move: moveSocialLink,
        remove: (id: string) => saving(() => deleteSocialLink(id)),
    };
}

export function useTexts(text: () => MusicText) {
    const framing = useImageFraming('portrait', imageUrl);
    const { form, save } = useDraft(text, textForm);
    const { errors, saving: busy, submit } = useSubmit();

    function upload(files: ArrayLike<Blob>) {
        const body = imageUpload(files);
        return body ? saving(async () => framing.uploaded((await uploadPortrait(body)).portrait)) : undefined;
    }

    return {
        form,
        errors,
        saving: busy,
        framing,
        upload,
        save: () => save(() => submit(() => saveText(textPayload(form)))),
        removePortrait: () => saving(deletePortrait),
    };
}
