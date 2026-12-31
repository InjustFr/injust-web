import { useApi } from '../useApi.ts';
import type { LocalizedText } from '../../domain/cents.ts';
import type { LegalDocument, LegalKind } from '../../domain/settingsForm.ts';

const { load, put } = useApi();
const LEGAL = '/api/admin/legal';

export const loadLegal = (target: { value: LegalDocument[] | null }) => load<LegalDocument[]>(LEGAL, target);
export const saveLegal = (kind: LegalKind, body: LocalizedText) => put<LegalDocument>(`${LEGAL}/${kind}`, { body });
