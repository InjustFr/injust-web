import { createI18n } from 'vue-i18n';
import { currentLanguage } from './locale.ts';

const files = import.meta.glob<Record<string, unknown>>('./*/*.json', { eager: true, import: 'default' });

const messages: Record<string, Record<string, unknown>> = {};
for (const [path, content] of Object.entries(files)) {
    const [, language = '', namespace = ''] = /^\.\/([a-z]{2})\/([a-zA-Z-]+)\.json$/.exec(path) ?? [];
    messages[language] = { ...messages[language], [namespace]: content };
}

const twoFormsCountingZeroAsOne = (choice: number, choicesLength: number) => {
    if (choicesLength === 3) return Math.min(choice, 2);
    return choice <= 1 ? 0 : 1;
};

export const i18n = createI18n({
    legacy: false,
    locale: currentLanguage(),
    fallbackLocale: 'en',
    messages: messages as Record<string, Record<string, string>>,
    pluralRules: { fr: twoFormsCountingZeroAsOne },
});

export const t = (key: string, named: Record<string, unknown> = {}): string => i18n.global.t(key, named);
