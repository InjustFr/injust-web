import { imageUpload } from '../infrastructure/api/images.js';
import { deleteShareImage, loadSeo, saveSeo, uploadShareImage } from '../infrastructure/api/seo.js';

export function useSeo() {
    return {
        load: loadSeo,
        save: saveSeo,
        imageBody: imageUpload,
        uploadImage: uploadShareImage,
        removeImage: deleteShareImage,
    };
}
