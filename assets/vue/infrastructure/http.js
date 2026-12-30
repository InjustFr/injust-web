export class ApiError extends Error {
    constructor(message, status, violations = []) {
        super(message);
        this.status = status;
        this.violations = violations;
    }

    get fieldErrors() {
        return Object.fromEntries(this.violations.map((v) => [v.propertyPath, v.title ?? v.message]));
    }
}

export function apiFailure(status, payload) {
    return new ApiError(payload?.detail ?? payload?.title ?? '', status, payload?.violations ?? []);
}

export async function request(method, url, body, headers = {}) {
    const json = body !== undefined && !(body instanceof FormData);
    let response;
    try {
        response = await fetch(url, {
            method,
            credentials: 'same-origin',
            headers: { Accept: 'application/json', ...(json ? { 'Content-Type': 'application/json' } : {}), ...headers },
            body: json ? JSON.stringify(body) : body,
        });
    } catch {
        throw new ApiError('', 0);
    }

    const payload = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) throw apiFailure(response.status, payload);

    return { payload, headers: response.headers };
}
