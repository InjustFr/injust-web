import js from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const convertedVue = [
    'assets/vue/presentation/ui/**/*.vue',
    'assets/vue/presentation/admin/components/shared/**/*.vue',
    'assets/vue/presentation/admin/components/lessons/**/*.vue',
    'assets/vue/presentation/admin/components/production/**/*.vue',
    'assets/vue/presentation/admin/components/orders/**/*.vue',
    'assets/vue/presentation/admin/components/messages/**/*.vue',
    'assets/vue/presentation/admin/pages/LessonsPage.vue',
    'assets/vue/presentation/admin/pages/ProductionPage.vue',
    'assets/vue/presentation/admin/pages/OrdersPage.vue',
    'assets/vue/presentation/admin/pages/MessagesPage.vue',
];

const converted = ['assets/**/*.ts', ...convertedVue];

const layoutRules = Object.fromEntries([
    'html-indent', 'html-self-closing', 'max-attributes-per-line', 'singleline-html-element-content-newline',
    'multiline-html-element-content-newline', 'first-attribute-linebreak', 'html-closing-bracket-newline',
    'html-closing-bracket-spacing', 'attributes-order',
].map((rule) => [`vue/${rule}`, 'off']));

export default [
    js.configs.recommended,
    ...pluginVue.configs['flat/recommended'],
    {
        files: ['assets/**/*.{js,ts,vue}', 'e2e/**/*.{js,mjs}'],
        languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.browser, ...globals.node } },
        rules: { ...layoutRules, 'vue/multi-word-component-names': 'off' },
    },
    {
        files: ['assets/**/*.ts'],
        languageOptions: { parser: tseslint.parser },
    },
    {
        files: ['assets/**/*.vue'],
        languageOptions: { parserOptions: { parser: { ts: tseslint.parser } } },
    },
    {
        files: converted,
        plugins: { '@typescript-eslint': tseslint.plugin },
        rules: {
            'no-undef': 'off',
            'no-unused-vars': 'off',
            'no-redeclare': 'off',
            'vue/require-default-prop': 'off',
            '@typescript-eslint/no-unused-vars': 'error',
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-non-null-assertion': 'error',
            '@typescript-eslint/ban-ts-comment': ['error', { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true }],
            'no-restricted-syntax': ['error', {
                selector: 'TSAsExpression > TSAsExpression[typeAnnotation.type="TSUnknownKeyword"]',
                message: 'Never go through unknown to force a type: check the value or fix the type.',
            }],
        },
    },
    {
        files: ['assets/**/*.{js,ts,vue}'],
        ignores: ['assets/vue/infrastructure/**', 'assets/**/*.test.{js,ts}', 'assets/vue/application/formStubs.ts'],
        rules: {
            'no-restricted-globals': ['error', ...['fetch', 'XMLHttpRequest'].map((name) => ({ name, message: 'Send requests through infrastructure/.' }))],
            'no-restricted-properties': ['error', ...['window', 'globalThis'].flatMap((object) => ['fetch', 'XMLHttpRequest'].map((property) => ({ object, property, message: 'Send requests through infrastructure/.' })))],
        },
    },
];
