import { ref } from 'vue';
import { loadOpenMessages } from '../infrastructure/api/messages.ts';
import { useSession } from '../infrastructure/useSession.ts';
import type { ContactMessage } from '../domain/messagesList.ts';

export function useAdminShell() {
    const open = ref<ContactMessage[]>([]);
    loadOpenMessages(open).catch(() => {});
    return { session: useSession(), open };
}
