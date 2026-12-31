<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { spotifyEmbedUrl } from '../../../domain/embedUrls.ts';
import type { SpotifyPlayerProps } from '../../../domain/embedUrls.ts';

const props = defineProps<SpotifyPlayerProps>();

const loaded = ref(false);
const frame = ref<HTMLIFrameElement | null>(null);

async function play() {
    loaded.value = true;
    await nextTick();
    frame.value?.focus();
}
</script>

<template>
    <iframe
        v-if="loaded"
        ref="frame"
        :class="['spotify-frame', `spotify-frame-${props.kind}`]"
        :src="spotifyEmbedUrl(props)"
        :title="title"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        referrerpolicy="strict-origin-when-cross-origin"
    ></iframe>
    <button v-else type="button" class="spotify-load" @click="play">
        <span class="spotify-load-label">{{ load }}</span>
        <span class="spotify-notice">{{ notice }}</span>
    </button>
</template>
