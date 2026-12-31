import { ref } from 'vue';
import { moveId, sortByIds } from '../domain/forms.ts';
import { offerPayload, pagePayload } from '../domain/lessonsForm.ts';
import type { LessonsAdmin, LessonsText, OfferForm } from '../domain/lessonsForm.ts';
import { t } from '../i18n/index.ts';
import { createOffer, deleteOffer, loadLessons, orderOffers, updateOffer, updatePage } from '../infrastructure/api/lessons.ts';
import { useToast } from './useToast.ts';

const lessons = ref<LessonsAdmin | null>(null);
let moving: Promise<unknown> = Promise.resolve();

export function useLessons() {
    const toast = useToast();
    const attempt = (action: () => unknown) => toast.attempt(action, t('admin.lessons.saved'));

    async function save(send: () => Promise<unknown>) {
        let errors: Record<string, string> = {};
        const done = await attempt(async () => {
            try {
                await send();
            } catch (error) {
                errors = (error as { fieldErrors?: Record<string, string> }).fieldErrors ?? {};
                throw error;
            }
        });
        return { done, errors };
    }

    return {
        lessons,
        load: () => loadLessons(lessons),
        saveOffer: (id: string | null | undefined, form: OfferForm) => save(() => (id ? updateOffer(id, offerPayload(form)) : createOffer(offerPayload(form)))),
        savePage: (form: LessonsText) => save(() => updatePage(pagePayload(form))),
        removeOffer: (id: string) => attempt(() => deleteOffer(id)),
        moveOffer(id: string, delta: number) {
            moving = moving.then(() => toast.attempt(async () => {
                const ids = moveId((lessons.value?.offers ?? []).map((offer) => offer.id), id, delta);
                await orderOffers(ids);
                sortByIds(lessons.value?.offers ?? [], ids);
            }));
            return moving;
        },
    };
}
