<script setup lang="ts">
import { CloudOff } from '@lucide/vue';
import { onErrorCaptured, ref, watch } from 'vue';
import type { VNode } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import BaseButton from '../../../ui/BaseButton.vue';
import EmptyState from '../../../ui/EmptyState.vue';

const props = defineProps<{ page: VNode }>();
const { t } = useI18n();
const route = useRoute();
const failed = ref(false);

watch(() => route.path, () => { failed.value = false; });

onErrorCaptured((error, instance) => {
    if (instance?.$.type !== props.page.type || instance.$.isMounted) return true;
    failed.value = true;
    console.error(error);
    return false;
});
</script>

<template>
    <EmptyState v-if="failed" role="alert" :icon="CloudOff" :title="t('admin.loadError.title')">
        <BaseButton @click="failed = false">{{ t('admin.loadError.retry') }}</BaseButton>
    </EmptyState>
    <Suspense v-else><component :is="page" /></Suspense>
</template>
