import { reactive } from 'vue';
import { errorText } from './errorText.ts';

export type ToastKind = 'success' | 'error' | 'info';
export type Toast = { id: number; type: ToastKind; message: string; duration: number };

const state = reactive<{ toasts: Toast[] }>({ toasts: [] });
let nextId = 1;

const DURATION: Record<ToastKind, number> = { success: 3500, error: 7000, info: 4000 };

function push(type: ToastKind, message: string) {
    state.toasts.push({ id: nextId++, type, message, duration: DURATION[type] });
}

function dismiss(id: number) {
    const index = state.toasts.findIndex((toast) => toast.id === id);
    if (index !== -1) {
        state.toasts.splice(index, 1);
    }
}

async function attempt(action: () => unknown, successMessage: string | null = null) {
    try {
        await action();
        if (successMessage) push('success', successMessage);
        return true;
    } catch (error) {
        push('error', errorText(error));
        return false;
    }
}

export function useToast() {
    return {
        toasts: state.toasts,
        success: (message: string) => push('success', message),
        error: (message: string) => push('error', message),
        info: (message: string) => push('info', message),
        attempt,
        dismiss,
    };
}
