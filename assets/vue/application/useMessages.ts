import { ref } from 'vue';
import { deleteMessage, loadMessages, setHandled } from '../infrastructure/api/messages.ts';
import type { ContactMessage } from '../domain/messagesList.ts';

export function useMessages() {
    const messages = ref<ContactMessage[] | null>(null);
    return { messages, loaded: loadMessages(messages) };
}

export const useMessageActions = () => ({ setHandled, deleteMessage });
