import { beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';
import type { EffectScope } from 'vue';

const session = vi.hoisted(() => ({ over: false }));
vi.mock('../infrastructure/adminRequest.ts', () => ({ sessionOver: () => session.over }));

import { confirmLeave, hasUnsaved, trackUnsaved, useLeaveQuestion } from './useUnsaved.ts';

const { asking, discard, keep } = useLeaveQuestion();
let scope: EffectScope;

function draft(typed: string) {
    const form = { typed };
    scope.run(() => trackUnsaved({ dirty: () => form.typed !== '', discard: () => { form.typed = ''; } }));
    return form;
}

beforeEach(() => {
    scope?.stop();
    scope = effectScope();
    keep();
    session.over = false;
});

describe('leaving', () => {
    it('moves at once when nothing is unsaved', () => {
        const move = vi.fn();
        draft('');
        confirmLeave(move);
        expect(move).toHaveBeenCalledOnce();
        expect(asking.value).toBe(false);
    });

    it('asks once and keeps the text until told to discard', () => {
        const first = draft('a');
        const second = draft('b');
        const move = vi.fn();
        const again = vi.fn();
        confirmLeave(move);
        confirmLeave(again);
        expect(asking.value).toBe(true);
        expect(move).not.toHaveBeenCalled();
        discard();
        expect([first.typed, second.typed, asking.value, hasUnsaved()]).toEqual(['', '', false, false]);
        expect(move).toHaveBeenCalledOnce();
        expect(again).not.toHaveBeenCalled();
    });

    it('forgets the forms that are gone', () => {
        draft('a');
        scope.stop();
        expect(hasUnsaved()).toBe(false);
    });

    it('holds nothing once the session is over', () => {
        draft('a');
        session.over = true;
        expect(hasUnsaved()).toBe(false);
    });
});
