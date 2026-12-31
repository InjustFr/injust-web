<script setup lang="ts">
import {
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogOverlay,
    AlertDialogPortal,
    AlertDialogRoot,
    AlertDialogTitle,
} from 'reka-ui';
import { onBeforeUnmount, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { hasUnsaved, useLeaveQuestion } from '../../application/useUnsaved.ts';
import BaseButton from './BaseButton.vue';

const { t } = useI18n();
const { asking, discard, keep } = useLeaveQuestion();

let opener: Element | null = null;
watch(asking, (open) => { if (open) opener = document.activeElement; }, { flush: 'sync' });

function giveFocusBack(event: Event) {
    event.preventDefault();
    const target = opener instanceof HTMLElement && opener.isConnected && opener !== document.body ? opener : document.getElementById('main');
    target?.focus({ preventScroll: true });
}

const warn = (event: Event) => { if (hasUnsaved()) event.preventDefault(); };
onMounted(() => window.addEventListener('beforeunload', warn));
onBeforeUnmount(() => window.removeEventListener('beforeunload', warn));
</script>

<template>
    <AlertDialogRoot :open="asking" @update:open="(open) => !open && keep()">
        <AlertDialogPortal>
            <AlertDialogOverlay class="modal">
                <AlertDialogContent class="modal__panel" @close-auto-focus="giveFocusBack">
                    <AlertDialogTitle class="modal__title">{{ t('ui.unsaved.title') }}</AlertDialogTitle>
                    <AlertDialogDescription class="unsaved-dialog__message">{{ t('ui.unsaved.message') }}</AlertDialogDescription>
                    <div class="actions-row">
                        <AlertDialogCancel as-child><BaseButton variant="secondary">{{ t('ui.unsaved.keep') }}</BaseButton></AlertDialogCancel>
                        <AlertDialogAction as-child><BaseButton variant="danger" @click="discard">{{ t('ui.unsaved.discard') }}</BaseButton></AlertDialogAction>
                    </div>
                </AlertDialogContent>
            </AlertDialogOverlay>
        </AlertDialogPortal>
    </AlertDialogRoot>
</template>

<style scoped>
.unsaved-dialog__message { margin: 0; color: var(--color-muted); }
</style>
