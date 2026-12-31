import { reactive, ref, watch } from 'vue';
import { moveId } from '../domain/forms.js';
import { imageUrl } from '../domain/imageUrl.js';
import { textForm, textPayload } from '../domain/musicForm.js';
import { t } from '../i18n/index.js';
import { imageUpload } from '../infrastructure/api/images.js';
import {
    createSocialLink, createVideo, deletePortrait, deleteSocialLink, deleteVideo, loadMusic,
    orderSocialLinks, orderVideos, saveText, uploadPortrait,
} from '../infrastructure/api/music.js';
import { useImageFraming } from './useImageFraming.js';
import { useToast } from './useToast.js';

let page = null;

export function useMusic() {
    page = ref(null);
    return { music: page, loaded: loadMusic(page) };
}

export const saving = (action) => useToast().attempt(action, t('admin.music.saved'));

export function mover(list, send) {
    let queue = Promise.resolve();
    return (id, delta) => {
        queue = queue.then(() => useToast().attempt(async () => {
            const items = page.value[list];
            const ids = moveId(items.map((item) => item.id), id, delta);
            await send(ids);
            items.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
        }));
        return queue;
    };
}

export function useSubmit() {
    const errors = ref({});
    const busy = ref(false);
    async function submit(action) {
        errors.value = {};
        busy.value = true;
        const done = await saving(async () => {
            try {
                await action();
            } catch (error) {
                errors.value = error.fieldErrors ?? {};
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

function useAddForm(blank, create) {
    const form = ref(blank());
    const { errors, saving: busy, submit } = useSubmit();
    async function add() {
        if (await submit(() => create(form.value))) form.value = blank();
    }
    return { form, errors, saving: busy, add };
}

export function useVideos() {
    return {
        ...useAddForm(() => ({ url: '', title: '' }), ({ url, title }) => createVideo({ url: url.trim(), title: title.trim() })),
        move: moveVideo,
        remove: (id) => saving(() => deleteVideo(id)),
    };
}

export function useSocialLinks() {
    return {
        ...useAddForm(
            () => ({ network: 'instagram', url: '', label: '' }),
            ({ network, url, label }) => createSocialLink({ network, url: url.trim(), label: label.trim() || null }),
        ),
        move: moveSocialLink,
        remove: (id) => saving(() => deleteSocialLink(id)),
    };
}

export function useTexts(text) {
    const framing = useImageFraming('portrait', imageUrl);
    const form = reactive(textForm(text()));
    const { errors, saving: busy, submit } = useSubmit();

    watch(text, (saved) => Object.assign(form, textForm(saved)));

    function upload(files) {
        const body = imageUpload(files);
        if (body) return saving(async () => framing.uploaded((await uploadPortrait(body)).portrait));
    }

    return {
        form,
        errors,
        saving: busy,
        framing,
        upload,
        save: () => submit(() => saveText(textPayload(form))),
        removePortrait: () => saving(deletePortrait),
    };
}
