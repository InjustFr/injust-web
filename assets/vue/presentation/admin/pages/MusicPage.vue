<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PageHeader from '../../ui/PageHeader.vue';
import { useMusic } from '../../../application/useMusic.ts';
import { confirmLeave } from '../../../application/useUnsaved.ts';
import LinksPanel from '../components/music/LinksPanel.vue';
import ReleasesPanel from '../components/music/ReleasesPanel.vue';
import TextsPanel from '../components/music/TextsPanel.vue';
import VideosPanel from '../components/music/VideosPanel.vue';

const TABS = ['releases', 'videos', 'texts', 'links'] as const;

const { t } = useI18n();
const { music, loaded } = useMusic();
const tab = ref<(typeof TABS)[number]>('releases');
await loaded;

function show(name: (typeof TABS)[number]) {
    if (name !== tab.value) confirmLeave(() => { tab.value = name; });
}
</script>

<template>
    <div class="music-page">
        <PageHeader :title="t('admin.music.title')" :subtitle="t('admin.music.subtitle')" />
        <nav class="music-page__tabs" :aria-label="t('admin.music.title')">
            <button v-for="name in TABS" :key="name" type="button" class="music-page__tab" :aria-pressed="tab === name" @click="show(name)">
                {{ t(`admin.music.tabs.${name}`) }}
            </button>
        </nav>
        <template v-if="music">
            <ReleasesPanel v-if="tab === 'releases'" :releases="music.releases" :finders="music.finders" />
            <VideosPanel v-else-if="tab === 'videos'" :videos="music.videos" />
            <TextsPanel v-else-if="tab === 'texts'" :text="music.text" />
            <LinksPanel v-else :links="music.socialLinks" />
        </template>
    </div>
</template>

<style scoped>
.music-page { display: flex; flex-direction: column; gap: var(--space-5); }
.music-page__tabs { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.music-page__tab { padding: var(--space-2) var(--space-4); border: 0.0625rem solid var(--color-border); border-radius: var(--radius); background: none; color: var(--color-muted); font-weight: 600; cursor: pointer; }
.music-page__tab[aria-pressed="true"] { border-color: var(--color-accent); color: var(--color-accent); }
</style>
