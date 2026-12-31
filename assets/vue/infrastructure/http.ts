export type Violation = { propertyPath: string; title?: string; message?: string };
type Problem = { detail?: string; title?: string; violations?: Violation[] };

export class ApiError extends Error {
    status: number;
    violations: Violation[];

    constructor(message: string, status: number, violations: Violation[] = []) {
        super(message);
        this.status = status;
        this.violations = violations;
    }

    get fieldErrors(): Record<string, string> {
        return Object.fromEntries(this.violations.map((v) => [v.propertyPath, v.title ?? v.message ?? '']));
    }
}

export function apiFailure(status: number, payload: unknown) {
    const problem = payload as Problem | null | undefined;
    return new ApiError(problem?.detail ?? problem?.title ?? '', status, problem?.violations ?? []);
}

export async function request(method: string, url: string, body?: unknown, headers: Record<string, string> = {}): Promise<{ payload: unknown; headers: Headers }> {
    const json = body !== undefined && !(body instanceof FormData);
    let response: Response;
    try {
        response = await fetch(url, {
            method,
            credentials: 'same-origin',
            headers: { Accept: 'application/json', ...(json ? { 'Content-Type': 'application/json' } : {}), ...headers },
            ...(body === undefined ? {} : { body: json ? JSON.stringify(body) : body as FormData }),
        });
    } catch {
        throw new ApiError('', 0);
    }

    const payload: unknown = response.status === 204 ? null : await response.json().catch(() => {
        if (response.ok) throw new ApiError('', response.status);
        return null;
    });
    if (!response.ok) throw apiFailure(response.status, payload);

    return { payload, headers: response.headers };
}
