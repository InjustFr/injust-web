import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => {
    Object.assign(globalThis, { document: { body: { dataset: {} }, getElementById: () => null, createElement: () => ({}) } });
    return { refreshAll: vi.fn() };
});
vi.mock('../infrastructure/useApi.ts', () => ({ useApi: () => api }));
const sent = vi.hoisted((): { url: string; file: File; resolve: (value: unknown) => void; reject: (error: Error) => void }[] => []);
vi.mock('../infrastructure/sendFile.ts', () => {
    class UploadCancelled extends Error {}
    return {
        UploadCancelled,
        sendFile: (url: string, file: File) => {
            const upload = { url, file } as (typeof sent)[number];
            const promise = new Promise((resolve, reject) => Object.assign(upload, { resolve, reject }));
            sent.push(upload);
            return { promise, abort: () => upload.reject(new UploadCancelled()) };
        },
    };
});

import { FILE_LIMITS } from '../domain/beatsForm.ts';
import { useBeatFile } from './useBeatFile.ts';
import { useToast } from './useToast.ts';

const flush = () => new Promise((resolve) => setTimeout(resolve));

beforeEach(() => {
    sent.length = 0;
    useToast().toasts.length = 0;
    api.refreshAll.mockReset();
});

afterEach(() => vi.clearAllMocks());

describe('useBeatFile', () => {
    it('refuses a file over the limit, naming it and the limit, and sends one exactly at it', () => {
        const { send } = useBeatFile('b1', 'preview');
        send({ name: 'big.mp3', size: FILE_LIMITS.preview + 1 } as File);
        expect(sent).toHaveLength(0);
        expect(useToast().toasts[0]?.message).toContain('big.mp3');
        expect(useToast().toasts[0]?.message).toContain('20 MB');
        send({ name: 'ok.mp3', size: FILE_LIMITS.preview } as File);
        expect(sent[0]?.url).toBe('/api/admin/beats/b1/preview');
    });

    it('ignores a second file while sending and reads everything again after success', async () => {
        const { state, send } = useBeatFile('b1', 'wav');
        send({ name: 'a.wav', size: 1 } as File);
        send({ name: 'b.wav', size: 1 } as File);
        expect(sent).toHaveLength(1);
        expect(api.refreshAll).not.toHaveBeenCalled();
        sent[0]?.resolve({});
        await flush();
        expect(state.value.status).toBe('done');
        expect(api.refreshAll).toHaveBeenCalledOnce();
    });

    it('reads nothing again after a failure or a cancel, and accepts another file', async () => {
        const { state, send, cancel } = useBeatFile('b1', 'mp3');
        send({ name: 'a.mp3', size: 1 } as File);
        sent[0]?.reject(new Error('down'));
        await flush();
        expect(state.value.status).toBe('failed');
        send({ name: 'b.mp3', size: 1 } as File);
        cancel();
        await flush();
        expect(state.value.status).toBe('cancelled');
        expect(api.refreshAll).not.toHaveBeenCalled();
    });
});
