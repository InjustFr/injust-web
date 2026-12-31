import { t } from '../i18n/index.ts';

export const errorText = (error: unknown) => (error as Error).message || t('common.error');
