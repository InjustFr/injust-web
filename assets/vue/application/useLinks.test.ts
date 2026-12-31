import { beforeEach, expect, test, vi } from 'vitest';

const links = vi.hoisted(() => ({ loadLinks: vi.fn(), createLink: vi.fn(), updateLink: vi.fn(), deleteLink: vi.fn(), orderLinks: vi.fn() }));
vi.mock('../infrastructure/api/links.ts', () => links);

import { useLinks } from './useLinks.ts';
import type { BioLink, LinkForm } from '../domain/linksForm.ts';

const link = { id: 'l1', label: { fr: 'Site', en: 'Site' }, url: 'https://a.test', icon: null, highlighted: false, visible: true, clicks: 3, position: 0 } as BioLink;
const body = { label: { fr: 'Site', en: 'Site' }, url: 'https://a.test', icon: null, highlighted: false, visible: true };
const form = { ...body, icon: '' } as LinkForm;

beforeEach(() => vi.resetAllMocks());

test('creates a new link and updates an edited one', () => {
    useLinks().save(null, form);
    useLinks().save(link, form);

    expect(links.createLink).toHaveBeenCalledExactlyOnceWith(body);
    expect(links.updateLink).toHaveBeenCalledExactlyOnceWith('l1', body);
});

test.each([{ highlighted: true }, { visible: false }])('changes only %j of a link', (changes) => {
    useLinks().change(link, changes);

    expect(links.updateLink).toHaveBeenCalledExactlyOnceWith('l1', { ...body, ...changes });
});

test('sends every id in the new order', () => {
    useLinks().move([{ id: 'l1' }, { id: 'l2' }, { id: 'l3' }] as BioLink[], 'l3', -1);

    expect(links.orderLinks).toHaveBeenCalledExactlyOnceWith(['l1', 'l3', 'l2']);
});
