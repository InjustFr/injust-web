import { useApi } from '../useApi.js';

const { load, post, put, del } = useApi();
const ROOT = '/api/admin/lessons';

export const loadLessons = (target) => load(ROOT, target);
export const createOffer = (body) => post(`${ROOT}/offers`, body);
export const updateOffer = (id, body) => put(`${ROOT}/offers/${id}`, body);
export const deleteOffer = (id) => del(`${ROOT}/offers/${id}`);
export const orderOffers = (ids) => put(`${ROOT}/offers/order`, { ids });
export const updatePage = (body) => put(`${ROOT}/page`, body);
