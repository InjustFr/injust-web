import { useApi } from '../useApi.ts';
import type { PageKey, SeoAdmin } from '../../domain/seoForm.ts';

const { load, post, put, del } = useApi();
const SEO = '/api/admin/seo';

export const loadSeo = (target: { value: SeoAdmin | null }) => load<SeoAdmin>(SEO, target);
export const saveSeo = (key: PageKey, page: unknown) => put(`${SEO}/${key}`, page);
export const uploadShareImage = (key: PageKey, body: FormData) => post(`${SEO}/${key}/image`, body);
export const deleteShareImage = (key: PageKey) => del(`${SEO}/${key}/image`);
