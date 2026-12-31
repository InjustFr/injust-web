import { expect, test } from 'vitest';
import { imageUpload } from './images.ts';

test('an image upload sends the first picked file as multipart field file', () => {
    const body = imageUpload([new Blob(['png'])]);
    expect(body?.get('file')).toBeInstanceOf(Blob);
    expect(body?.getAll('file')).toHaveLength(1);
    expect(imageUpload([])).toBeNull();
});
