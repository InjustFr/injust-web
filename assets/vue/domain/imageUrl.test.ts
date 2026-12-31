import { expect, test } from 'vitest';
import { imageUrl } from './imageUrl.ts';

test('an image is addressed by its ulid, none without one', () => {
    expect(imageUrl(null)).toBeNull();
    expect(imageUrl('01ABC')).toBe('/media/images/01ABC.webp');
});
