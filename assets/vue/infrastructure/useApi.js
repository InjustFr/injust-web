import { adminRequest } from './adminRequest.js';
import { followed, load, refreshAll, saved } from './responseCache.js';

const REFRESH_HEADER = 'X-Refresh';
const REFRESHED_HEADER = 'X-Refreshed';

async function get(url) {
    return (await adminRequest('GET', url)).payload;
}

async function change(method, url, body) {
    const refresh = followed();
    const { payload, headers } = await adminRequest(method, url, body, refresh.length > 0 ? { [REFRESH_HEADER]: JSON.stringify(refresh) } : {});
    const { data, refreshed = {} } = headers.has(REFRESHED_HEADER) ? payload : { data: payload };
    saved(refreshed);
    return data;
}

export function useApi() {
    return {
        load,
        refreshAll,
        get,
        post: (url, body = {}) => change('POST', url, body),
        put: (url, body = {}) => change('PUT', url, body),
        patch: (url, body = {}) => change('PATCH', url, body),
        del: (url) => change('DELETE', url),
    };
}
