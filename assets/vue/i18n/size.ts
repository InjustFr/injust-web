import { currentLanguage, intlLocale } from './locale.ts';

const UNITS = ['B', 'KB', 'MB', 'GB'];
const FRENCH_UNITS = ['o', 'Ko', 'Mo', 'Go'];

export function formatSize(bytes: number) {
    const units = currentLanguage() === 'fr' ? FRENCH_UNITS : UNITS;
    const power = Math.min(Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024)), units.length - 1);
    return `${new Intl.NumberFormat(intlLocale(), { maximumFractionDigits: 1 }).format(bytes / 1024 ** power)} ${units[power]}`;
}
