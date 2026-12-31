import { useApi } from '../useApi.ts';
import type { ContactMessage } from '../../domain/messagesList.ts';

const { load, put, del } = useApi();
const MESSAGES = '/api/admin/messages';

export const loadMessages = (target: { value: ContactMessage[] | null }) => load<ContactMessage[]>(`${MESSAGES}?status=all`, target);
export const loadOpenMessages = (target: { value: ContactMessage[] | null }) => load<ContactMessage[]>(MESSAGES, target);
export const setHandled = (id: string, handled: boolean) => put(`${MESSAGES}/${id}/handled`, { handled });
export const deleteMessage = (id: string) => del(`${MESSAGES}/${id}`);
