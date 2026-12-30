import { useApi } from '../useApi.js';

const { load, post, put, del } = useApi();
const LINKS = '/api/admin/links';

export const loadLinks = (target) => load(LINKS, target);
export const createLink = (link) => post(LINKS, link);
export const updateLink = (id, link) => put(`${LINKS}/${id}`, link);
export const deleteLink = (id) => del(`${LINKS}/${id}`);
export const orderLinks = (ids) => put(`${LINKS}/order`, { ids });
