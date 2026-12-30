import { tierPayload } from '../domain/beatsForm.js';
import { moveId } from '../domain/forms.js';
import { createTier, deleteTier, orderTiers, updateTier } from '../infrastructure/api/beats.js';

export function useLicences() {
    return {
        save: (tier, form) => (tier ? updateTier(tier.id, tierPayload(form)) : createTier(tierPayload(form))),
        remove: deleteTier,
        move: (tiers, id, delta) => orderTiers(moveId(tiers.map((tier) => tier.id), id, delta)),
    };
}
