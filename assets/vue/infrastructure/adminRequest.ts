import { request } from './http.ts';

let over = false;

export const sessionOver = () => over;

export function signedOut<T>(error: T): T {
    if ((error as { status?: number }).status === 401) {
        over = true;
        window.addEventListener('pagehide', () => { over = false; }, { once: true });
        window.location.assign('/login');
    }
    return error;
}

export async function adminRequest(method: string, url: string, body?: unknown, headers?: Record<string, string>) {
    try {
        return await request(method, url, body, headers);
    } catch (error) {
        throw signedOut(error);
    }
}
