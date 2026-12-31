import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.hoisted(() => {
    Object.assign(globalThis, { document: { body: { dataset: {} }, getElementById: () => null, createElement: () => ({}) } });
});

import { i18n } from '../i18n/index.ts';
import { useFileUpload } from './useFileUpload.ts';

class FakeXhr {
    static last: FakeXhr;

    upload: { onprogress?: (event: { lengthComputable: boolean; loaded: number; total: number }) => void };
    headers: Record<string, string>;
    method = '';
    url = '';
    body: unknown;
    aborted = false;
    status = 0;
    responseText = '';
    onload: () => void = () => {};
    onerror: () => void = () => {};
    onabort: () => void = () => {};

    constructor() {
        this.upload = {};
        this.headers = {};
        FakeXhr.last = this;
    }

    open(method: string, url: string) {
        this.method = method;
        this.url = url;
    }

    setRequestHeader(name: string, value: string) {
        this.headers[name] = value;
    }

    send(body: unknown) {
        this.body = body;
    }

    abort() {
        this.aborted = true;
        this.onabort();
    }

    respond(status: number, payload?: unknown) {
        this.status = status;
        this.responseText = payload === undefined ? '' : JSON.stringify(payload);
        this.onload();
    }
}

beforeEach(() => {
    vi.stubGlobal('XMLHttpRequest', FakeXhr);
    vi.stubGlobal('FormData', class { append(name: string, value: unknown) { Object.assign(this, { [name]: value }); } });
    vi.stubGlobal('window', { location: { assign: vi.fn() } });
});

afterEach(() => vi.unstubAllGlobals());

describe('useFileUpload', () => {
    const upload = (onDone = vi.fn()) => useFileUpload('/api/x', { onDone });

    it('walks idle, uploading, processing, done and calls onDone', async () => {
        const onDone = vi.fn();
        const { state, start } = upload(onDone);
        expect(state.value.status).toBe('idle');
        const finished = start(new File([], 'a.mp3'));
        expect(state.value.status).toBe('uploading');
        FakeXhr.last.upload.onprogress?.({ lengthComputable: true, loaded: 1, total: 4 });
        expect(state.value.percent).toBe(25);
        FakeXhr.last.upload.onprogress?.({ lengthComputable: true, loaded: 4, total: 4 });
        expect(state.value.status).toBe('processing');
        FakeXhr.last.respond(200, { id: 'b1' });
        await expect(finished).resolves.toBe(true);
        expect(state.value.status).toBe('done');
        expect(onDone).toHaveBeenCalledOnce();
    });

    it('fails on a success it cannot read', async () => {
        const onDone = vi.fn();
        const { state, start } = upload(onDone);
        const finished = start(new Blob());
        FakeXhr.last.respond(200);
        await expect(finished).resolves.toBe(false);
        expect(state.value).toMatchObject({ status: 'failed', error: i18n.global.t('common.error') });
        expect(onDone).not.toHaveBeenCalled();
    });

    it('fails with the message and resolves false', async () => {
        const onDone = vi.fn();
        const { state, start } = upload(onDone);
        const finished = start(new Blob());
        FakeXhr.last.respond(422, { detail: 'Wrong format' });
        await expect(finished).resolves.toBe(false);
        expect(state.value).toEqual({ status: 'failed', percent: 0, error: 'Wrong format' });
        expect(onDone).not.toHaveBeenCalled();
    });

    it('shows the common text for an error page and for a lost connection', async () => {
        for (const lose of [() => FakeXhr.last.respond(502), () => FakeXhr.last.onerror()]) {
            const { state, start } = upload();
            const finished = start(new Blob());
            lose();
            await finished;
            expect(state.value.error).toBe(i18n.global.t('common.error'));
        }
    });

    it('cancels', async () => {
        const onDone = vi.fn();
        const { state, start, cancel } = upload(onDone);
        const finished = start(new Blob());
        cancel();
        await expect(finished).resolves.toBe(false);
        expect(state.value.status).toBe('cancelled');
        expect(onDone).not.toHaveBeenCalled();
        start(new Blob());
        expect(state.value.status).toBe('uploading');
    });

    it('does nothing when cancelling while idle and refuses a second start while busy', async () => {
        const { state, start, cancel } = upload();
        cancel();
        expect(state.value.status).toBe('idle');
        start(new Blob());
        const before = FakeXhr.last;
        await expect(start(new Blob())).resolves.toBe(false);
        expect(FakeXhr.last).toBe(before);
    });
});
