import type { Session } from '../domain/dashboard.ts';

let session: Session | null | undefined;

export function useSession() {
    if (session === undefined) {
        const element = document.getElementById('app-session');
        session = element ? JSON.parse(element.textContent ?? 'null') as Session : null;
    }
    return session;
}
