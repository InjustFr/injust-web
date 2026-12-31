import { useApi } from '../useApi.ts';
import type { IdentityForm, Section, Settings, SiteImage } from '../../domain/settingsForm.ts';

const { load, post, put, del } = useApi();
const SETTINGS = '/api/admin/settings';

export const loadSettings = (target: { value: Settings | null }) => load<Settings>(SETTINGS, target);
export const saveSections = (sections: Record<Section, boolean>) => put(`${SETTINGS}/sections`, sections);
export const saveCheckout = (enabled: boolean) => put(`${SETTINGS}/checkout`, { enabled });
export const saveIdentity = (identity: IdentityForm) => put(`${SETTINGS}/legal-identity`, identity);
export const saveGeneral = (general: unknown) => put(`${SETTINGS}/general`, general);
export const uploadImage = (slot: SiteImage, body: FormData) => post<Settings>(`${SETTINGS}/images/${slot}`, body);
export const deleteImage = (slot: SiteImage) => del(`${SETTINGS}/images/${slot}`);
