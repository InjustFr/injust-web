import { ref } from 'vue';
import { loadBeats } from '../infrastructure/api/beats.ts';
import { loadLessons } from '../infrastructure/api/lessons.ts';
import { loadOpenMessages } from '../infrastructure/api/messages.ts';
import { loadMusic } from '../infrastructure/api/music.ts';
import { loadProduction } from '../infrastructure/api/production.ts';
import { loadSettings } from '../infrastructure/api/settings.ts';
import type { BeatsAdmin } from '../domain/beatsForm.ts';
import type { LessonsAdmin } from '../domain/lessonsForm.ts';
import type { ContactMessage } from '../domain/messagesList.ts';
import type { MusicAdmin } from '../domain/musicForm.ts';
import type { ProductionAdmin } from '../domain/productionForm.ts';
import type { Settings } from '../domain/settingsForm.ts';

export function useDashboard() {
    const settings = ref<Settings | null>(null);
    const music = ref<MusicAdmin | null>(null);
    const lessons = ref<LessonsAdmin | null>(null);
    const production = ref<ProductionAdmin | null>(null);
    const beats = ref<BeatsAdmin | null>(null);
    const messages = ref<ContactMessage[] | null>(null);
    const loaded = Promise.all([
        loadSettings(settings),
        loadMusic(music),
        loadLessons(lessons),
        loadProduction(production),
        loadBeats(beats),
        loadOpenMessages(messages),
    ]);
    return { settings, music, lessons, production, beats, messages, loaded };
}
