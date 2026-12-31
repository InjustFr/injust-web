import { createApp } from 'vue';
import type { Component } from 'vue';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import LoginPage from './vue/presentation/auth/LoginPage.vue';
import { i18n } from './vue/i18n/index.ts';

const PAGES: Record<string, Component> = { LoginPage };

const root = document.getElementById('auth');
const page = PAGES[root?.dataset['component'] ?? ''];
if (root && page) {
    createApp(page, JSON.parse(root.dataset['props'] ?? '{}') as Record<string, unknown>).use(i18n).mount(root);
}
