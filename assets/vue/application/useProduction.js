import { ref } from 'vue';
import { moveId } from '../domain/forms.js';
import { pagePayload, portfolioPayload, servicePayload } from '../domain/productionForm.js';
import { t } from '../i18n/index.js';
import { imageUpload } from '../infrastructure/api/images.js';
import {
    createItem, createService, deleteCover, deleteItem, deleteService, loadProduction,
    orderItems, orderServices, updateItem, updatePage, updateService, uploadCover,
} from '../infrastructure/api/production.js';
import { useToast } from './useToast.js';

const production = ref(null);
let moving = Promise.resolve();

export function useProduction() {
    const toast = useToast();
    const attempt = (action) => toast.attempt(action, t('admin.production.saved'));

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

    function move(list, order, id, delta) {
        moving = moving.then(() => toast.attempt(() => order(moveId(production.value[list].map((entry) => entry.id), id, delta))));
        return moving;
    }

    return {
        production,
        load: () => loadProduction(production),
        saveService: (id, form) => save(() => (id ? updateService(id, servicePayload(form)) : createService(servicePayload(form)))),
        saveItem: (id, form) => save(() => (id ? updateItem(id, portfolioPayload(form)) : createItem(portfolioPayload(form)))),
        savePage: (form) => save(() => updatePage(pagePayload(form))),
        removeService: (id) => attempt(() => deleteService(id)),
        removeItem: (id) => attempt(() => deleteItem(id)),
        moveService: (id, delta) => move('services', orderServices, id, delta),
        moveItem: (id, delta) => move('portfolio', orderItems, id, delta),
        addCover(id, files, framing) {
            const body = imageUpload(files);
            if (body) return attempt(async () => framing.uploaded((await uploadCover(id, body)).cover));
        },
        removeCover: (id) => attempt(() => deleteCover(id)),
    };
}
