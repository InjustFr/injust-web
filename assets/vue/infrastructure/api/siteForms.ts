import { request } from '../http.ts';

export const postForm = async <T = unknown>(url: string, payload: unknown, locale: string): Promise<T> => (await request('POST', url, payload, { 'Accept-Language': locale })).payload as T;
