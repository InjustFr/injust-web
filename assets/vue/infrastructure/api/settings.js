import { useApi } from '../useApi.js';

const { load, post, put, del } = useApi();
const SETTINGS = '/api/admin/settings';

export const loadSettings = (target) => load(SETTINGS, target);
export const saveSections = (sections) => put(`${SETTINGS}/sections`, sections);
export const saveCheckout = (enabled) => put(`${SETTINGS}/checkout`, { enabled });
export const saveIdentity = (identity) => put(`${SETTINGS}/legal-identity`, identity);
export const saveGeneral = (general) => put(`${SETTINGS}/general`, general);
export const uploadImage = (slot, body) => post(`${SETTINGS}/images/${slot}`, body);
export const deleteImage = (slot) => del(`${SETTINGS}/images/${slot}`);
