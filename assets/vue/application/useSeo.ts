import { imageUpload } from '../infrastructure/api/images.ts';
import { deleteShareImage, loadSeo, saveSeo, uploadShareImage } from '../infrastructure/api/seo.ts';

export function useSeo() {
    return {
        load: loadSeo,
        save: saveSeo,
        imageBody: imageUpload,
        uploadImage: uploadShareImage,
        removeImage: deleteShareImage,
    };
}
