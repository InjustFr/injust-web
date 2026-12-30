import { useApi } from '../useApi.js';

const { load, refreshAll, post, put, del } = useApi();
const BEATS = '/api/admin/beats';
const TIERS = `${BEATS}/tiers`;

export { refreshAll };

export const loadBeats = (target) => load(BEATS, target);
export const createBeat = (beat) => post(BEATS, beat);
export const updateBeat = (id, beat) => put(`${BEATS}/${id}`, beat);
export const deleteBeat = (id) => del(`${BEATS}/${id}`);
export const orderBeats = (ids) => put(`${BEATS}/order`, { ids });

export const uploadCover = (id, body) => post(`${BEATS}/${id}/cover`, body);
export const deleteCover = (id) => del(`${BEATS}/${id}/cover`);

export const fileUrl = (beatId, slot) => (slot === 'preview' ? `${BEATS}/${beatId}/preview` : `${BEATS}/${beatId}/files/${slot}`);
export const deleteFile = (beatId, slot) => del(fileUrl(beatId, slot));

export const createTier = (tier) => post(TIERS, tier);
export const updateTier = (id, tier) => put(`${TIERS}/${id}`, tier);
export const deleteTier = (id) => del(`${TIERS}/${id}`);
export const orderTiers = (ids) => put(`${TIERS}/order`, { ids });

export const savePage = (page) => put(`${BEATS}/page`, page);
