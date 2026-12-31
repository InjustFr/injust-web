import { useApi } from '../useApi.ts';
import type { LessonsAdmin } from '../../domain/lessonsForm.ts';

const { load, post, put, del } = useApi();
const ROOT = '/api/admin/lessons';

export const loadLessons = (target: { value: LessonsAdmin | null }) => load<LessonsAdmin>(ROOT, target);
export const createOffer = (body: unknown) => post(`${ROOT}/offers`, body);
export const updateOffer = (id: string, body: unknown) => put(`${ROOT}/offers/${id}`, body);
export const deleteOffer = (id: string) => del(`${ROOT}/offers/${id}`);
export const orderOffers = (ids: string[]) => put(`${ROOT}/offers/order`, { ids });
export const updatePage = (body: unknown) => put(`${ROOT}/page`, body);
