import { ref } from 'vue';
import { deleteMessage, loadMessages, setHandled } from '../infrastructure/api/messages.js';

export function useMessages() {
    const messages = ref(null);
    return { messages, loaded: loadMessages(messages) };
}

export const useMessageActions = () => ({ setHandled, deleteMessage });
