import type { ContactTopic } from './contactForm.ts';

export type ContactMessage = {
    id: string;
    name: string;
    email: string;
    topic: ContactTopic;
    offerRef: string | null;
    offerLabel: string | null;
    body: string;
    locale: string;
    receivedAt: string;
    handled: boolean;
    handledAt: string | null;
};

export const visibleMessages = (messages: ContactMessage[], showHandled: boolean) => showHandled ? messages : messages.filter((message) => !message.handled);

export function groupByDate(messages: ContactMessage[]) {
    const groups: { date: string; items: ContactMessage[] }[] = [];
    for (const message of messages) {
        const date = message.receivedAt.slice(0, 10);
        const last = groups.at(-1);
        if (last?.date === date) last.items.push(message);
        else groups.push({ date, items: [message] });
    }
    return groups;
}

export const replyHref = (email: string) => `mailto:${encodeURIComponent(email)}`;
