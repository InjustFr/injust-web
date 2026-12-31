import { loadLegal, saveLegal } from '../infrastructure/api/legal.js';

export function useLegal() {
    return { load: loadLegal, save: saveLegal };
}
