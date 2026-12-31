import './styles/site/fonts.css';
import './styles/site/tokens.css';
import './styles/site/base.css';
import './styles/site/home.css';
import './styles/site/services.css';
import './styles/site/lessons.css';
import './styles/site/production.css';
import './styles/site/beats.css';
import './styles/site/contact.css';
import './styles/site/checkout.css';
import './styles/site/withdrawal.css';
import './styles/site/listen.css';

import type { Component } from 'vue';

const overHero = document.querySelector('.site-header-over');
if (overHero) {
    const toggle = () => overHero.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
}

const islands = import.meta.glob<{ default: Component }>('./vue/presentation/site/islands/*.vue');

document.querySelectorAll<HTMLElement>('[data-island]').forEach(async (element) => {
    const load = islands[`./vue/presentation/site/islands/${element.dataset['island']}.vue`];
    if (!load) {
        return;
    }
    const [{ createApp }, { default: island }] = await Promise.all([import('vue'), load()]);
    createApp(island, JSON.parse(element.dataset['props'] ?? '{}') as Record<string, unknown>).mount(element);
});
