import { useApi } from '../useApi.js';

const { load, post, put, del } = useApi();
const music = '/api/admin/music';
const release = (id) => `${music}/releases/${id}`;

export const loadMusic = (target) => load(music, target);

export const createRelease = (body) => post(`${music}/releases`, body);
export const updateRelease = (id, body) => put(release(id), body);
export const deleteRelease = (id) => del(release(id));
export const featureRelease = (id, featured) => put(`${release(id)}/featured`, { featured });
export const orderReleases = (ids) => put(`${music}/releases/order`, { ids });
export const uploadCover = (id, body) => post(`${release(id)}/cover`, body);
export const deleteCover = (id) => del(`${release(id)}/cover`);
export const refreshLinks = (id) => post(`${release(id)}/links/refresh`);
export const hidePlatforms = (id, platforms) => put(`${release(id)}/hidden-platforms`, { platforms });

export const createVideo = (body) => post(`${music}/videos`, body);
export const deleteVideo = (id) => del(`${music}/videos/${id}`);
export const orderVideos = (ids) => put(`${music}/videos/order`, { ids });

export const saveText = (body) => put(`${music}/text`, body);
export const uploadPortrait = (body) => post(`${music}/portrait`, body);
export const deletePortrait = () => del(`${music}/portrait`);

export const createSocialLink = (body) => post(`${music}/links`, body);
export const deleteSocialLink = (id) => del(`${music}/links/${id}`);
export const orderSocialLinks = (ids) => put(`${music}/links/order`, { ids });
