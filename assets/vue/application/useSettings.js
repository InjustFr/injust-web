import { imageUpload } from '../infrastructure/api/images.js';
import { deleteImage, loadSettings, saveCheckout, saveGeneral, saveIdentity, saveSections, uploadImage } from '../infrastructure/api/settings.js';

export function useSettings() {
    return {
        load: loadSettings,
        switchSection: (sections, name, enabled) => saveSections({ ...sections, [name]: enabled }),
        switchCheckout: saveCheckout,
        saveIdentity,
        saveGeneral,
        imageBody: imageUpload,
        uploadImage,
        removeImage: deleteImage,
    };
}
