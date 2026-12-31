import { ref } from 'vue';
import { moveId, sortByIds } from '../domain/forms.ts';
import { pagePayload, portfolioPayload, servicePayload } from '../domain/productionForm.ts';
import type { PortfolioForm, ProductionAdmin, ProductionText, ServiceForm } from '../domain/productionForm.ts';
import type { useImageFraming } from './useImageFraming.ts';
import { t } from '../i18n/index.ts';
import { imageUpload } from '../infrastructure/api/images.ts';
import {
    createItem, createService, deleteCover, deleteItem, deleteService, loadProduction,
    orderItems, orderServices, updateItem, updatePage, updateService, uploadCover,
} from '../infrastructure/api/production.ts';
import { useToast } from './useToast.ts';

const production = ref<ProductionAdmin | null>(null);
let moving: Promise<unknown> = Promise.resolve();

export function useProduction() {
    const toast = useToast();
    const attempt = (action: () => unknown) => toast.attempt(action, t('admin.production.saved'));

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

    function move(list: 'services' | 'portfolio', order: (ids: string[]) => Promise<unknown>, id: string, delta: number) {
        const entries = (): { id: string }[] => production.value?.[list] ?? [];
        moving = moving.then(() => toast.attempt(async () => {
            const ids = moveId(entries().map((entry) => entry.id), id, delta);
            await order(ids);
            sortByIds(entries(), ids);
        }));
        return moving;
    }

    return {
        production,
        load: () => loadProduction(production),
        saveService: (id: string | null | undefined, form: ServiceForm) => save(() => (id ? updateService(id, servicePayload(form)) : createService(servicePayload(form)))),
        saveItem: (id: string | null | undefined, form: PortfolioForm) => save(() => (id ? updateItem(id, portfolioPayload(form)) : createItem(portfolioPayload(form)))),
        savePage: (form: ProductionText) => save(() => updatePage(pagePayload(form))),
        removeService: (id: string) => attempt(() => deleteService(id)),
        removeItem: (id: string) => attempt(() => deleteItem(id)),
        moveService: (id: string, delta: number) => move('services', orderServices, id, delta),
        moveItem: (id: string, delta: number) => move('portfolio', orderItems, id, delta),
        addCover(id: string, files: ArrayLike<Blob>, framing: ReturnType<typeof useImageFraming>) {
            const body = imageUpload(files);
            return body ? attempt(async () => framing.uploaded((await uploadCover(id, body)).cover)) : undefined;
        },
        removeCover: (id: string) => attempt(() => deleteCover(id)),
    };
}
