import { useApi } from '../useApi.ts';
import type { Focus, ImageFocus } from '../../domain/focusPoint.ts';

const { get, put } = useApi();
const focusUrl = (id: string) => `/api/admin/images/${id}/focus`;

export const listFocuses = () => get<ImageFocus[]>('/api/admin/images/focus');
export const readFocus = (id: string) => get<ImageFocus>(focusUrl(id));
export const saveFocus = (id: string, focus: Focus) => put<ImageFocus>(focusUrl(id), focus);

export function imageUpload(files: ArrayLike<Blob>): FormData | null {
    const [file] = Array.from(files);
    if (!file) return null;
    const body = new FormData();
    body.append('file', file);
    return body;
}
