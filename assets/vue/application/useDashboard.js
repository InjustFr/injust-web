import { ref } from 'vue';
import { loadBeats } from '../infrastructure/api/beats.js';
import { loadLessons } from '../infrastructure/api/lessons.js';
import { loadOpenMessages } from '../infrastructure/api/messages.js';
import { loadMusic } from '../infrastructure/api/music.js';
import { loadProduction } from '../infrastructure/api/production.js';
import { loadSettings } from '../infrastructure/api/settings.js';

export function useDashboard() {
    const settings = ref(null);
    const music = ref(null);
    const lessons = ref(null);
    const production = ref(null);
    const beats = ref(null);
    const messages = ref(null);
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
