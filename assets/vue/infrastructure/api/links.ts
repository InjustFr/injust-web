import { useApi } from '../useApi.ts';
import type { BioLink } from '../../domain/linksForm.ts';

const { load, post, put, del } = useApi();
const LINKS = '/api/admin/links';

export const loadLinks = (target: { value: BioLink[] | null }) => load<BioLink[]>(LINKS, target);
export const createLink = (link: unknown) => post<BioLink>(LINKS, link);
export const updateLink = (id: string, link: unknown) => put<BioLink>(`${LINKS}/${id}`, link);
export const deleteLink = (id: string) => del(`${LINKS}/${id}`);
export const orderLinks = (ids: string[]) => put(`${LINKS}/order`, { ids });
