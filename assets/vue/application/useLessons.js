import { ref } from 'vue';
import { moveId } from '../domain/forms.js';
import { offerPayload, pagePayload } from '../domain/lessonsForm.js';
import { t } from '../i18n/index.js';
import { createOffer, deleteOffer, loadLessons, orderOffers, updateOffer, updatePage } from '../infrastructure/api/lessons.js';
import { useToast } from './useToast.js';

const lessons = ref(null);
let moving = Promise.resolve();

export function useLessons() {
    const toast = useToast();
    const attempt = (action) => toast.attempt(action, t('admin.lessons.saved'));

    async function save(send) {
        let errors = {};
        const done = await attempt(async () => {
            try {
                await send();
            } catch (error) {
                errors = error.fieldErrors ?? {};
                throw error;
            }
        });
        return { done, errors };
    }

    return {
        lessons,
        load: () => loadLessons(lessons),
        saveOffer: (id, form) => save(() => (id ? updateOffer(id, offerPayload(form)) : createOffer(offerPayload(form)))),
        savePage: (form) => save(() => updatePage(pagePayload(form))),
        removeOffer: (id) => attempt(() => deleteOffer(id)),
        moveOffer(id, delta) {
            moving = moving.then(() => toast.attempt(() => orderOffers(moveId(lessons.value.offers.map((offer) => offer.id), id, delta))));
            return moving;
        },
    };
}
