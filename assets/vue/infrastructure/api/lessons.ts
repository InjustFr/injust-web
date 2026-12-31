import { useApi } from '../useApi.ts';
import type { LessonsAdmin } from '../../domain/lessonsForm.ts';
import type { offerPayload, pagePayload } from '../../domain/lessonsForm.ts';

const { load, post, put, del } = useApi();
const ROOT = '/api/admin/lessons';

export const loadLessons = (target: { value: LessonsAdmin | null }) => load<LessonsAdmin>(ROOT, target);
export const createOffer = (body: ReturnType<typeof offerPayload>) => post(`${ROOT}/offers`, body);
export const updateOffer = (id: string, body: ReturnType<typeof offerPayload>) => put(`${ROOT}/offers/${id}`, body);
export const deleteOffer = (id: string) => del(`${ROOT}/offers/${id}`);
export const orderOffers = (ids: string[]) => put(`${ROOT}/offers/order`, { ids });
export const updatePage = (body: ReturnType<typeof pagePayload>) => put(`${ROOT}/page`, body);
