export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const length = (text: string) => [...text].length;

export type FormFailure = { status?: number; fieldErrors?: Record<string, string>; message?: string };

export type FailureLabels = { invalid: string; tooMany: string; error: string };

export function failure({ status, fieldErrors = {}, message }: FormFailure, labels: FailureLabels) {
    if (Object.keys(fieldErrors).length > 0) {
        return { fields: fieldErrors, message: labels.invalid };
    }
    const fallback = ({ 422: labels.invalid, 429: labels.tooMany } as Record<number, string>)[status ?? 0] ?? labels.error;

    return { fields: {}, message: message || fallback };
}
