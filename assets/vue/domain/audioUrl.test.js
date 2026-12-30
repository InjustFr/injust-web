import { expect, test } from 'vitest';
import { audioUrl } from './audioUrl.js';

test('builds the address of a preview', () => {
    expect(audioUrl('01ABC')).toBe('/media/audio/01ABC.mp3');
});
