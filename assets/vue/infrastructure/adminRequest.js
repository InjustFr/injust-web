import { request } from './http.js';

export function signedOut(error) {
    if (error.status === 401) window.location.assign('/login');
    return error;
}

export async function adminRequest(method, url, body, headers) {
    try {
        return await request(method, url, body, headers);
    } catch (error) {
        throw signedOut(error);
    }
}
