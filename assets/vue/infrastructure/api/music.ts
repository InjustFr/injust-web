import { useApi } from '../useApi.ts';
import type { MusicAdmin, Platform } from '../../domain/musicForm.ts';
import type { FinderStatus } from '../../domain/releaseLinks.ts';
import type { releasePayload, textPayload } from '../../domain/musicForm.ts';

const { load, post, put, del } = useApi();
const music = '/api/admin/music';
const release = (id: string) => `${music}/releases/${id}`;

export const loadMusic = (target: { value: MusicAdmin | null }) => load<MusicAdmin>(music, target);

export const createRelease = (body: ReturnType<typeof releasePayload>) => post<{ id: string }>(`${music}/releases`, body);
export const updateRelease = (id: string, body: ReturnType<typeof releasePayload>) => put<{ id: string } | null>(release(id), body);
export const deleteRelease = (id: string) => del(release(id));
export const featureRelease = (id: string, featured: boolean) => put(`${release(id)}/featured`, { featured });
export const orderReleases = (ids: string[]) => put(`${music}/releases/order`, { ids });
export const uploadCover = (id: string, body: FormData) => post<{ cover: string }>(`${release(id)}/cover`, body);
export const deleteCover = (id: string) => del(`${release(id)}/cover`);
export const refreshLinks = (id: string) => post<{ report: Partial<Record<Platform, FinderStatus>> }>(`${release(id)}/links/refresh`);
export const hidePlatforms = (id: string, platforms: Platform[]) => put(`${release(id)}/hidden-platforms`, { platforms });

export const createVideo = (body: unknown) => post(`${music}/videos`, body);
export const deleteVideo = (id: string) => del(`${music}/videos/${id}`);
export const orderVideos = (ids: string[]) => put(`${music}/videos/order`, { ids });

export const saveText = (body: ReturnType<typeof textPayload>) => put(`${music}/text`, body);
export const uploadPortrait = (body: FormData) => post<{ portrait: string }>(`${music}/portrait`, body);
export const deletePortrait = () => del(`${music}/portrait`);

export const createSocialLink = (body: unknown) => post(`${music}/links`, body);
export const deleteSocialLink = (id: string) => del(`${music}/links/${id}`);
export const orderSocialLinks = (ids: string[]) => put(`${music}/links/order`, { ids });
