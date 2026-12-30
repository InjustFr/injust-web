import { useApi } from '../useApi.js';

const { load, post, put, del } = useApi();
const SEO = '/api/admin/seo';

export const loadSeo = (target) => load(SEO, target);
export const saveSeo = (key, page) => put(`${SEO}/${key}`, page);
export const uploadShareImage = (key, body) => post(`${SEO}/${key}/image`, body);
export const deleteShareImage = (key) => del(`${SEO}/${key}/image`);
