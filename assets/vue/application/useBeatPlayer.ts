import { computed, onScopeDispose, ref } from 'vue';
import { idle, player, progress } from '../domain/beatTable.ts';
import type { PlayerState } from '../domain/beatTable.ts';
import type { Ref } from 'vue';

type PlayableBeat = { id: string; preview: string | null };
type Audio = { src: string; play: () => Promise<void>; pause: () => void };

export function useBeatPlayer(audio: Readonly<Ref<Audio | null>>, rows: PlayableBeat[], shown: Readonly<Ref<{ id: string }[]>>) {
    const state = ref(idle);
    const time = ref(0);
    const duration = ref(0);
    const current = computed(() => rows.find((row) => row.id === state.value.current) ?? null);
    const played = computed(() => progress(time.value, duration.value));

    function apply(next: PlayerState) {
        const changed = next.current !== state.value.current;
        state.value = next;
        const element = audio.value;
        if (!element) return;
        if (next.current === null) {
            element.pause();
            time.value = 0;

            return;
        }
        if (changed) {
            time.value = 0;
            duration.value = 0;
            element.src = current.value?.preview ?? '';
        }
        if (next.playing) {
            element.play().catch(() => {});
        } else {
            element.pause();
        }
    }

    const toggle = (id: string) => apply(player(state.value, { type: 'toggle', id }));
    const ended = () => apply(player(state.value, { type: 'ended', queue: shown.value.map((row) => row.id) }));
    const send = (type: 'pause' | 'play') => {
        state.value = player(state.value, { type });
    };
    const isPlaying = (row: { id: string }) => state.value.current === row.id && state.value.playing;

    onScopeDispose(() => audio.value?.pause());

    return { state, time, duration, played, toggle, ended, send, isPlaying };
}
