import { request } from './http.ts';

export function signedOut<T>(error: T): T {
    if ((error as { status?: number }).status === 401) window.location.assign('/login');
    return error;
}

export async function adminRequest(method: string, url: string, body?: unknown, headers?: Record<string, string>) {
    try {
        return await request(method, url, body, headers);
    } catch (error) {
        throw signedOut(error);
    }
}
