import { tierPayload } from '../domain/beatsForm.ts';
import type { LicenceTier, TierForm } from '../domain/beatsForm.ts';
import { moveId } from '../domain/forms.ts';
import { createTier, deleteTier, orderTiers, updateTier } from '../infrastructure/api/beats.ts';

export function useLicences() {
    return {
        save: (tier: LicenceTier | null | undefined, form: TierForm) => (tier ? updateTier(tier.id, tierPayload(form)) : createTier(tierPayload(form))),
        remove: deleteTier,
        move: (tiers: LicenceTier[], id: string, delta: number) => orderTiers(moveId(tiers.map((tier) => tier.id), id, delta)),
    };
}
