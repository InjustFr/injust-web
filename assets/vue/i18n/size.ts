import { intlLocale } from './locale.ts';

const UNITS = ['B', 'KB', 'MB', 'GB'];

export function formatSize(bytes: number) {
    const power = Math.min(Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024)), UNITS.length - 1);
    return `${new Intl.NumberFormat(intlLocale(), { maximumFractionDigits: 1 }).format(bytes / 1024 ** power)} ${UNITS[power]}`;
}
