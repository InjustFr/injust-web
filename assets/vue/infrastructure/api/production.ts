import { useApi } from '../useApi.ts';
import type { ProductionAdmin } from '../../domain/productionForm.ts';
import type { pagePayload, portfolioPayload, servicePayload } from '../../domain/productionForm.ts';

const { load, post, put, del } = useApi();
const ROOT = '/api/admin/production';

export const loadProduction = (target: { value: ProductionAdmin | null }) => load<ProductionAdmin>(ROOT, target);
export const createService = (body: ReturnType<typeof servicePayload>) => post(`${ROOT}/services`, body);
export const updateService = (id: string, body: ReturnType<typeof servicePayload>) => put(`${ROOT}/services/${id}`, body);
export const deleteService = (id: string) => del(`${ROOT}/services/${id}`);
export const orderServices = (ids: string[]) => put(`${ROOT}/services/order`, { ids });
export const createItem = (body: ReturnType<typeof portfolioPayload>) => post(`${ROOT}/portfolio`, body);
export const updateItem = (id: string, body: ReturnType<typeof portfolioPayload>) => put(`${ROOT}/portfolio/${id}`, body);
export const deleteItem = (id: string) => del(`${ROOT}/portfolio/${id}`);
export const orderItems = (ids: string[]) => put(`${ROOT}/portfolio/order`, { ids });
export const uploadCover = (id: string, body: FormData) => post<{ cover: string }>(`${ROOT}/portfolio/${id}/cover`, body);
export const deleteCover = (id: string) => del(`${ROOT}/portfolio/${id}/cover`);
export const updatePage = (body: ReturnType<typeof pagePayload>) => put(`${ROOT}/page`, body);
