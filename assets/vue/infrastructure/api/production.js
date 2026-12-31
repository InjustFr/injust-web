import { useApi } from '../useApi.js';

const { load, post, put, del } = useApi();
const ROOT = '/api/admin/production';

export const loadProduction = (target) => load(ROOT, target);
export const createService = (body) => post(`${ROOT}/services`, body);
export const updateService = (id, body) => put(`${ROOT}/services/${id}`, body);
export const deleteService = (id) => del(`${ROOT}/services/${id}`);
export const orderServices = (ids) => put(`${ROOT}/services/order`, { ids });
export const createItem = (body) => post(`${ROOT}/portfolio`, body);
export const updateItem = (id, body) => put(`${ROOT}/portfolio/${id}`, body);
export const deleteItem = (id) => del(`${ROOT}/portfolio/${id}`);
export const orderItems = (ids) => put(`${ROOT}/portfolio/order`, { ids });
export const uploadCover = (id, body) => post(`${ROOT}/portfolio/${id}/cover`, body);
export const deleteCover = (id) => del(`${ROOT}/portfolio/${id}/cover`);
export const updatePage = (body) => put(`${ROOT}/page`, body);
