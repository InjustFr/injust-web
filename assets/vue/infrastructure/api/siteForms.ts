import { request } from '../http.ts';

export const postForm = async <T = unknown, B = unknown>(url: string, payload: B, locale: string): Promise<T> => (await request('POST', url, payload, { 'Accept-Language': locale })).payload as T;
