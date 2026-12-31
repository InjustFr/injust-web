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
import { onBeforeUnmount, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { hasUnsaved, useLeaveQuestion } from '../../application/useUnsaved.ts';
import BaseButton from './BaseButton.vue';

const { t } = useI18n();
const { asking, discard, keep } = useLeaveQuestion();

const warn = (event: Event) => { if (hasUnsaved()) event.preventDefault(); };
onMounted(() => window.addEventListener('beforeunload', warn));
onBeforeUnmount(() => window.removeEventListener('beforeunload', warn));
</script>

<template>
    <AlertDialogRoot :open="asking" @update:open="(open) => !open && keep()">
        <AlertDialogPortal>
            <AlertDialogOverlay class="modal unsaved-dialog">
                <AlertDialogContent class="modal__panel">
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
:global(.modal.unsaved-dialog) { z-index: calc(var(--z-modal) + 1); }
.unsaved-dialog__message { margin: 0; color: var(--color-muted); }
</style>
