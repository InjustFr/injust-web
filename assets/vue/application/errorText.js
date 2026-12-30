import { t } from '../i18n/index.js';

export const errorText = (error) => error.message || t('common.error');
