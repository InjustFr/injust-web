export type UploadState = { status: 'idle' | 'uploading' | 'processing' | 'done' | 'failed' | 'cancelled'; percent: number; error: string | null };
export type UploadEvent =
    | { type: 'start' | 'done' | 'cancel' | 'reset' }
    | { type: 'progress'; loaded: number; total: number }
    | { type: 'fail'; error: string };
type Transition = (state: UploadState, event: UploadEvent) => UploadState;

export const idle = (): UploadState => ({ status: 'idle', percent: 0, error: null });

export const isBusy = (state: UploadState) => state.status === 'uploading' || state.status === 'processing';

function progress(state: UploadState, event: UploadEvent): UploadState {
    if (event.type !== 'progress' || state.status !== 'uploading' || event.total <= 0) return state;
    const { loaded, total } = event;
    return loaded >= total
        ? { status: 'processing', percent: 100, error: null }
        : { status: 'uploading', percent: Math.min(99, Math.round((loaded / total) * 100)), error: null };
}

const whileBusy = (next: (event: UploadEvent) => UploadState): Transition => (state, event) => (isBusy(state) ? next(event) : state);

const TRANSITIONS: Record<UploadEvent['type'], Transition> = {
    start: (state) => (isBusy(state) ? state : { status: 'uploading', percent: 0, error: null }),
    progress,
    done: whileBusy(() => ({ status: 'done', percent: 100, error: null })),
    fail: whileBusy((event) => ({ status: 'failed', percent: 0, error: event.type === 'fail' ? event.error : null })),
    cancel: whileBusy(() => ({ status: 'cancelled', percent: 0, error: null })),
    reset: idle,
};

export const reduce = (state: UploadState, event: UploadEvent): UploadState => (Object.hasOwn(TRANSITIONS, event.type) ? TRANSITIONS[event.type](state, event) : state);
