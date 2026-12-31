import { ref } from 'vue';
import { loadOpenMessages } from '../infrastructure/api/messages.js';
import { useSession } from '../infrastructure/useSession.js';

export function useAdminShell() {
    const open = ref([]);
    loadOpenMessages(open).catch(() => {});
    return { session: useSession(), open };
}
