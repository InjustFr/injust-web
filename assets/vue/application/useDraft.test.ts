import { describe, expect, it } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import { legalDraft } from '../domain/settingsForm.ts';
import { useDraft } from './useDraft.ts';
import { confirmLeave, hasUnsaved, useLeaveQuestion } from './useUnsaved.ts';

const doc = (kind: string, fr: string, en = 'en') => ({ kind, body: { fr, en } });

function draft(saved = doc('privacy', 'old')) {
    const source = ref(saved);
    return { source, ...useDraft(() => source.value, legalDraft, (document) => document?.kind) };
}

describe('unsaved', () => {
    it('counts typed text until it is saved, put back or discarded', async () => {
        const scope = effectScope();
        const { source, form, save } = scope.run(() => draft()) as ReturnType<typeof draft>;
        expect(hasUnsaved()).toBe(false);
        form.fr = 'typed ';
        await save(async () => false);
        expect(hasUnsaved()).toBe(true);
        await save(async () => {
            source.value = doc('privacy', 'typed');
            return true;
        });
        expect(hasUnsaved()).toBe(false);
        form.fr = 'more';
        confirmLeave(() => {});
        useLeaveQuestion().discard();
        expect(form.fr).toBe('typed');
        scope.stop();
    });
});

describe('refresh', () => {
    it('keeps the changed field and updates the one left alone', async () => {
        const { source, form } = draft();
        form.fr = 'typed';
        source.value = doc('privacy', 'other', 'new');
        await nextTick();
        expect(form).toEqual({ fr: 'typed', en: 'new' });
    });

    it('replaces everything when another document is shown', async () => {
        const { source, form } = draft();
        form.fr = 'typed';
        source.value = doc('mentions', 'mentions fr', 'mentions en');
        await nextTick();
        expect(form).toEqual({ fr: 'mentions fr', en: 'mentions en' });
    });
});

describe('save', () => {
    it('shows what was saved and keeps what was typed meanwhile', async () => {
        const { source, form, save } = draft();
        form.fr = ' sent ';
        form.en = ' sent too ';
        await save(async () => {
            form.en = 'typed meanwhile';
            source.value = doc('privacy', 'sent', 'sent too');
            return true;
        });
        expect(form).toEqual({ fr: 'sent', en: 'typed meanwhile' });
    });

    it('shows the trimmed text when the saved value did not change', async () => {
        const { source, form, save } = draft();
        form.fr = 'old ';
        await save(async () => {
            source.value = doc('privacy', 'old');
            return true;
        });
        expect(form.fr).toBe('old');
    });

    it('keeps the typed text when the save fails', async () => {
        const { source, form, save } = draft();
        form.fr = '';
        await save(async () => {
            source.value = doc('privacy', 'old');
            return false;
        });
        expect(form.fr).toBe('');
    });

    it('does not go back to the previous text when no fresh data came', async () => {
        const { source, form, save } = draft();
        form.fr = ' sent ';
        await save(async () => true);
        expect(form.fr).toBe(' sent ');
        source.value = doc('privacy', 'sent');
        await nextTick();
        expect(form.fr).toBe('sent');
    });

    it('does not put the first document into the one now shown', async () => {
        const { source, form, save } = draft();
        form.fr = 'sent';
        await save(async () => {
            source.value = doc('mentions', 'sent');
            await nextTick();
            return true;
        });
        expect(form).toEqual({ fr: 'sent', en: 'en' });
        source.value = doc('mentions', 'next');
        await nextTick();
        expect(form.fr).toBe('next');
    });
});
