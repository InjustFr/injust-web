import { request } from '../http.js';

export const postForm = async (url, payload, locale) => (await request('POST', url, payload, { 'Accept-Language': locale })).payload;
