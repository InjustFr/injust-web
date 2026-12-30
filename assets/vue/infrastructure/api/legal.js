import { useApi } from '../useApi.js';

const { load, put } = useApi();
const LEGAL = '/api/admin/legal';

export const loadLegal = (target) => load(LEGAL, target);
export const saveLegal = (kind, body) => put(`${LEGAL}/${kind}`, { body });
