import { useApi } from '../useApi.js';

const { get, put } = useApi();
const focusUrl = (id) => `/api/admin/images/${id}/focus`;

export const listFocuses = () => get('/api/admin/images/focus');
export const readFocus = (id) => get(focusUrl(id));
export const saveFocus = (id, focus) => put(focusUrl(id), focus);

export function imageUpload(files) {
    if (files.length === 0) return null;
    const body = new FormData();
    body.append('file', files[0]);
    return body;
}
