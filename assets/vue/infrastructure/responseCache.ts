import { getCurrentScope, onScopeDispose } from 'vue';
import { adminRequest } from './adminRequest.ts';

type Target = { value: unknown };

const cache = new Map<string, unknown>();
const targets = new Map<string, Set<Target>>();
const fetching = new Map<string, Promise<unknown>>();
const current = new Set<string>();
let generation = 0;
let preloaded: Map<string, unknown> | null = null;

function takePreloaded(url: string) {
    if (preloaded === null) {
        const element = document.getElementById('app-preload');
        preloaded = new Map(element ? Object.entries(JSON.parse(element.textContent ?? '{}') as Record<string, unknown>) : []);
        element?.remove();
    }
    if (!preloaded.has(url)) return { found: false };
    const data = preloaded.get(url);
    preloaded.delete(url);
    return { found: true, data };
}

function publish(url: string, data: unknown) {
    cache.set(url, data);
    current.add(url);
    targets.get(url)?.forEach((target) => { target.value = data; });
}

function follow(url: string, target: Target) {
    if (!targets.has(url)) targets.set(url, new Set());
    targets.get(url)?.add(target);
    if (getCurrentScope()) {
        onScopeDispose(() => {
            targets.get(url)?.delete(target);
            if (targets.get(url)?.size === 0) targets.delete(url);
        });
    }
}

function fresh(url: string): Promise<unknown> {
    if (!fetching.has(url)) {
        const startedAt = generation;
        const request = adminRequest('GET', url)
            .finally(() => fetching.delete(url))
            .then(({ payload }) => {
                if (startedAt === generation) publish(url, payload);
                return current.has(url) ? cache.get(url) : fresh(url);
            });
        fetching.set(url, request);
    }
    return fetching.get(url) as Promise<unknown>;
}

export async function load<T>(url: string, target: { value: T | null }): Promise<T> {
    follow(url, target);
    const preload = takePreloaded(url);
    if (preload.found) {
        publish(url, preload.data);
        return preload.data as T;
    }
    if (cache.has(url)) {
        target.value = cache.get(url) as T;
        fresh(url).catch(() => {});
        return target.value as T;
    }
    return fresh(url) as Promise<T>;
}

export const followed = () => [...targets.keys()];

function outdate() {
    generation += 1;
    current.clear();
}

export function saved(refreshed: Record<string, unknown>) {
    outdate();
    Object.entries(refreshed).forEach(([url, data]) => publish(url, data));
    followed().filter((url) => !current.has(url) && !fetching.has(url)).forEach((url) => fresh(url).catch(() => {}));
}

export async function refreshAll() {
    outdate();
    await Promise.allSettled(followed().map((url) => fresh(url)));
}
