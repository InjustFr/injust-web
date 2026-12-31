import { getCurrentScope, onScopeDispose } from 'vue';
import { adminRequest } from './adminRequest.js';

const cache = new Map();
const targets = new Map();
const fetching = new Map();
const current = new Set();
let generation = 0;
let preloaded = null;

function takePreloaded(url) {
    if (preloaded === null) {
        const element = document.getElementById('app-preload');
        preloaded = new Map(element ? Object.entries(JSON.parse(element.textContent)) : []);
        element?.remove();
    }
    if (!preloaded.has(url)) return { found: false };
    const data = preloaded.get(url);
    preloaded.delete(url);
    return { found: true, data };
}

function publish(url, data) {
    cache.set(url, data);
    current.add(url);
    targets.get(url)?.forEach((target) => { target.value = data; });
}

function follow(url, target) {
    if (!targets.has(url)) targets.set(url, new Set());
    targets.get(url).add(target);
    if (getCurrentScope()) {
        onScopeDispose(() => {
            targets.get(url)?.delete(target);
            if (targets.get(url)?.size === 0) targets.delete(url);
        });
    }
}

function fresh(url) {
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
    return fetching.get(url);
}

export async function load(url, target) {
    follow(url, target);
    const preload = takePreloaded(url);
    if (preload.found) {
        publish(url, preload.data);
        return preload.data;
    }
    if (cache.has(url)) {
        target.value = cache.get(url);
        fresh(url).catch(() => {});
        return target.value;
    }
    return fresh(url);
}

export const followed = () => [...targets.keys()];

function outdate() {
    generation += 1;
    current.clear();
}

export function saved(refreshed) {
    outdate();
    Object.entries(refreshed).forEach(([url, data]) => publish(url, data));
    followed().filter((url) => !current.has(url) && !fetching.has(url)).forEach((url) => fresh(url).catch(() => {}));
}

export async function refreshAll() {
    outdate();
    await Promise.allSettled(followed().map((url) => fresh(url)));
}
