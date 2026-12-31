import { useApi } from '../useApi.ts';
import type { Beat, BeatsAdmin, BeatsText, FileSlot, LicenceTier } from '../../domain/beatsForm.ts';

const { load, refreshAll, post, put, del } = useApi();
const BEATS = '/api/admin/beats';
const TIERS = `${BEATS}/tiers`;

export { refreshAll };

export const loadBeats = (target: { value: BeatsAdmin | null }) => load<BeatsAdmin>(BEATS, target);
export const createBeat = (beat: unknown) => post<Beat>(BEATS, beat);
export const updateBeat = (id: string, beat: unknown) => put<Beat>(`${BEATS}/${id}`, beat);
export const deleteBeat = (id: string) => del(`${BEATS}/${id}`);
export const orderBeats = (ids: string[]) => put(`${BEATS}/order`, { ids });

export const uploadCover = (id: string, body: FormData) => post<{ cover: string }>(`${BEATS}/${id}/cover`, body);
export const deleteCover = (id: string) => del(`${BEATS}/${id}/cover`);

export const fileUrl = (beatId: string, slot: FileSlot) => (slot === 'preview' ? `${BEATS}/${beatId}/preview` : `${BEATS}/${beatId}/files/${slot}`);
export const deleteFile = (beatId: string, slot: FileSlot) => del(fileUrl(beatId, slot));

export const createTier = (tier: unknown) => post<LicenceTier>(TIERS, tier);
export const updateTier = (id: string, tier: unknown) => put<LicenceTier>(`${TIERS}/${id}`, tier);
export const deleteTier = (id: string) => del(`${TIERS}/${id}`);
export const orderTiers = (ids: string[]) => put(`${TIERS}/order`, { ids });

export const savePage = (page: BeatsText) => put(`${BEATS}/page`, page);
