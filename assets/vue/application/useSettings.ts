import { imageUpload } from '../infrastructure/api/images.ts';
import { deleteImage, loadSettings, saveCheckout, saveGeneral, saveIdentity, saveSections, uploadImage } from '../infrastructure/api/settings.ts';
import type { Section } from '../domain/settingsForm.ts';

export function useSettings() {
    return {
        load: loadSettings,
        switchSection: (sections: Record<Section, boolean>, name: Section, enabled: boolean) => saveSections({ ...sections, [name]: enabled }),
        switchCheckout: saveCheckout,
        saveIdentity,
        saveGeneral,
        imageBody: imageUpload,
        uploadImage,
        removeImage: deleteImage,
    };
}
