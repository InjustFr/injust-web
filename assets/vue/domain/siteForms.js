export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const length = (text) => [...text].length;

export function failure({ status, fieldErrors = {}, message }, labels) {
    if (Object.keys(fieldErrors).length > 0) {
        return { fields: fieldErrors, message: labels.invalid };
    }
    const fallback = { 422: labels.invalid, 429: labels.tooMany }[status] ?? labels.error;

    return { fields: {}, message: message || fallback };
}
