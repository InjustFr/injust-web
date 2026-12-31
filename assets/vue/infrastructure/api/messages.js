import { useApi } from '../useApi.js';

const { load, put, del } = useApi();
const MESSAGES = '/api/admin/messages';

export const loadMessages = (target) => load(`${MESSAGES}?status=all`, target);
export const loadOpenMessages = (target) => load(MESSAGES, target);
export const setHandled = (id, handled) => put(`${MESSAGES}/${id}/handled`, { handled });
export const deleteMessage = (id) => del(`${MESSAGES}/${id}`);
