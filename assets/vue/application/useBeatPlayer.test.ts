import { describe, expect, it, vi } from 'vitest';
import { computed, effectScope, ref } from 'vue';
import { useBeatPlayer } from './useBeatPlayer.ts';

const rows: [{ id: string; preview: string }, { id: string; preview: string }] = [{ id: 'a', preview: '/a.mp3' }, { id: 'b', preview: '/b.mp3' }];

function setup() {
    const element = { src: '', play: vi.fn(async () => {}), pause: vi.fn() };
    const queue = ref([...rows]);
    const scope = effectScope();
    const beats = scope.run(() => useBeatPlayer(ref(element), rows, computed(() => queue.value))) as ReturnType<typeof useBeatPlayer>;
    return { element, queue, scope, ...beats };
}

describe('useBeatPlayer', () => {
    it('plays from zero, pauses, resumes where it was and replaces the sound', () => {
        const { element, time, duration, played, toggle, isPlaying } = setup();
        toggle('a');
        expect([element.src, time.value, isPlaying(rows[0])]).toEqual(['/a.mp3', 0, true]);
        time.value = 5;
        duration.value = 10;
        toggle('a');
        expect([element.pause.mock.calls.length, isPlaying(rows[0])]).toEqual([1, false]);
        toggle('a');
        expect([time.value, played.value, element.play.mock.calls.length]).toEqual([5, 0.5, 2]);
        toggle('b');
        expect([element.src, time.value, duration.value, isPlaying(rows[0])]).toEqual(['/b.mp3', 0, 0, false]);
    });

    it('follows the browser', () => {
        const { toggle, send, isPlaying } = setup();
        toggle('a');
        send('pause');
        expect(isPlaying(rows[0])).toBe(false);
        send('play');
        expect(isPlaying(rows[0])).toBe(true);
    });

    it('plays the next beat shown, then stops after the last or a filtered one', () => {
        const { element, queue, state, time, toggle, ended } = setup();
        queue.value = [rows[1], rows[0]];
        toggle('b');
        ended();
        expect(element.src).toBe('/a.mp3');
        time.value = 3;
        ended();
        expect([state.value.current, time.value]).toEqual([null, 0]);
        toggle('a');
        queue.value = [rows[1]];
        ended();
        expect(state.value.current).toBeNull();
    });

    it('pauses the sound when the table is removed', () => {
        const { element, scope } = setup();
        scope.stop();
        expect(element.pause).toHaveBeenCalledOnce();
    });
});
