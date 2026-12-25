import { signIn } from './session.js';

const FRAME = Buffer.concat([Buffer.from([0xff, 0xfb, 0x90, 0x00]), Buffer.alloc(413)]);
const PREVIEW = { name: 'preview.mp3', mimeType: 'audio/mpeg', buffer: Buffer.concat(Array.from({ length: 380 }, () => FRAME)) };
const VIDEO_ID = 'dQw4w9WgXcQ';

export const longName = (label, length = 80) => label.padEnd(length, '_guitare_electrique_accordee_en_drop_do');
const both = (label, length) => ({ fr: longName(`${label}FR`, length), en: longName(label, length) });

const identity = {
    name: longName('Artist'),
    businessForm: 'EI',
    siren: '123456782',
    address: `${longName('Street')}, 75000 Paris`,
    email: `${longName('demo', 60)}@example.com`,
    phone: '+33 1 23 45 67 89',
    publicationDirector: longName('Director'),
    mediatorName: longName('Mediator'),
    mediatorUrl: `https://mediator.example.com/${longName('page')}`,
    hostName: longName('Host'),
    hostAddress: `${longName('Avenue')}, 75000 Paris`,
    hostPhone: '+33 1 98 76 54 32',
};

async function call(request, method, url, options = {}) {
    const response = await request.fetch(url, { method, ...options });
    if (!response.ok()) throw new Error(`${method} ${url} answered ${response.status()}: ${await response.text()}`);
    return response.status() === 204 ? null : response.json();
}

async function asEditor(browser, baseURL, work) {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();
    await signIn(page);
    const result = await work(page.request);
    await context.close();
    return result;
}

const setLegal = (request, data) => call(request, 'PUT', '/api/admin/settings/legal-identity', { data });
const setCheckout = (request, enabled) => call(request, 'PUT', '/api/admin/settings/checkout', { data: { enabled } });
const setSections = (request, open) => call(request, 'PUT', '/api/admin/settings/sections', { data: { lessons: open, production: open, beats: open } });

export function openLongSite(browser, baseURL) {
    return asEditor(browser, baseURL, async (request) => {
        const { legal } = await call(request, 'GET', '/api/admin/settings');
        await setLegal(request, identity);
        await setSections(request, true);
        await setCheckout(request, true);
        const added = [];
        const add = async (url, data) => {
            const item = await call(request, 'POST', url, { data });
            added.push(`${url}/${item.id}`);
            return item;
        };
        const links = [{ platform: 'bandcamp', url: `https://bandcamp.com/${longName('album')}` }];
        const release = await add('/api/admin/music/releases', { title: longName('Release'), type: 'single', releaseDate: '2020-01-01', description: both('Description'), tracks: [{ title: longName('Track'), durationSeconds: 200 }], links });
        await add('/api/admin/music/videos', { url: `https://youtu.be/${VIDEO_ID}`, title: longName('Video') });
        await add('/api/admin/music/links', { network: 'other', url: `https://example.com/${longName('social')}`, label: longName('Social', 60) });
        await add('/api/admin/links', { label: both('Link'), url: `https://${longName('link', 60).replaceAll('_', '-')}.example/${longName('page')}`, icon: 'bandcamp', highlighted: true, visible: true });
        const lesson = await add('/api/admin/lessons/offers', { kind: 'pack', sessions: 100, format: 'at-teacher', minutes: 240, price: { cents: 1234567 }, title: both('Lesson'), description: both('Description') });
        await add('/api/admin/production/services', { kind: 'mix-master', pricing: 'quote', price: { cents: 1234567 }, title: both('Service'), description: both('Description'), deliveryDays: 120, revisions: 10 });
        await add('/api/admin/production/portfolio', { title: longName('Work'), artist: longName('Artist'), roles: ['production', 'mix-master', 'arrangement', 'recording'], year: 2026, url: null });
        const tier = await add('/api/admin/beats/tiers', { price: { cents: 1234567 }, name: both('Tier'), summary: both('Summary'), deliverables: ['mp3'], exclusive: false, streamCap: 500000, copyCap: 10000, videoCap: 3 });
        const tags = Array.from({ length: 8 }, (_, index) => longName(`tag${index}`, 24));
        const beat = await add('/api/admin/beats', { title: longName('Beat'), slug: null, bpm: 300, key: 'c-sharp-minor', tags, visible: true });
        await call(request, 'POST', `/api/admin/beats/${beat.id}/preview`, { multipart: { file: PREVIEW } });
        await call(request, 'POST', `/api/admin/beats/${beat.id}/files/mp3`, { multipart: { file: { ...PREVIEW, name: `${longName('master')}.mp3` } } });
        return { legal, added, release, lesson, tier, beat };
    });
}

export function closeLongSite(browser, baseURL, { legal, added }) {
    return asEditor(browser, baseURL, async (request) => {
        for (const url of added) await call(request, 'DELETE', url);
        await setCheckout(request, false);
        await setSections(request, false);
        await setLegal(request, legal);
    });
}
