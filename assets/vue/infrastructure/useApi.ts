import { adminRequest } from './adminRequest.ts';
import { followed, load, refreshAll, saved } from './responseCache.ts';

const REFRESH_HEADER = 'X-Refresh';
const REFRESHED_HEADER = 'X-Refreshed';

type Refreshed = { data: unknown; refreshed?: Record<string, unknown> };

async function get<T>(url: string): Promise<T> {
    return (await adminRequest('GET', url)).payload as T;
}

async function change<T>(method: string, url: string, body?: unknown): Promise<T> {
    const refresh = followed();
    const { payload, headers } = await adminRequest(method, url, body, refresh.length > 0 ? { [REFRESH_HEADER]: JSON.stringify(refresh) } : {});
    const { data, refreshed = {} } = (headers.has(REFRESHED_HEADER) ? payload : { data: payload }) as Refreshed;
    saved(refreshed);
    return data as T;
}

export function useApi() {
    return {
        load,
        refreshAll,
        get,
        post: <T = unknown>(url: string, body: unknown = {}) => change<T>('POST', url, body),
        put: <T = unknown>(url: string, body: unknown = {}) => change<T>('PUT', url, body),
        patch: <T = unknown>(url: string, body: unknown = {}) => change<T>('PATCH', url, body),
        del: <T = unknown>(url: string) => change<T>('DELETE', url),
    };
}
