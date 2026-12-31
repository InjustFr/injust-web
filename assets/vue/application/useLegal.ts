import { loadLegal, saveLegal } from '../infrastructure/api/legal.ts';

export function useLegal() {
    return { load: loadLegal, save: saveLegal };
}
