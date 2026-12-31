import { expect, test } from './support/test.js';
import { expectCleanLayout, expectCleanWidths, openDrawn, outsideOrdersTable, SIZES } from './support/layout.js';
import { measureLayout } from './support/measure.js';
import { closeLongSite, longName, openLongSite } from './support/long-names.js';
import { ADMIN_PAGES } from './support/admin-pages.js';
import { signIn } from './support/session.js';

const SITE = ['/', '/fr', '/beats', '/lessons', '/production', '/contact', '/withdrawal', '/legal/mentions', '/no-such-page'];

let site;

test.beforeAll(async ({ browser, baseURL }) => {
    site = await openLongSite(browser, baseURL);
});

test.afterAll(async ({ browser, baseURL }) => {
    if (site) await closeLongSite(browser, baseURL, site);
});

for (const path of SITE) {
    test(`nothing is cut off on ${path}`, async ({ page }) => {
        await expectCleanLayout(page, path);
    });
}

for (const path of ADMIN_PAGES) {
    test(`nothing is cut off on ${path}`, async ({ page }) => {
        await signIn(page);
        await expectCleanLayout(page, path);
    });
}

test('nothing is cut off on an admin page that failed to load', async ({ page }) => {
    await signIn(page);
    await page.route('**/api/admin/**', (route) => route.fulfill({ status: 500, body: '' }));
    await openDrawn(page, '/admin/beats', page.getByRole('button', { name: 'Try again' }));
    await expectCleanWidths(page, 'a failed admin page');
});

test('nothing is cut off on the listen page of a long release', async ({ page }) => {
    await expectCleanLayout(page, `/listen/${site.release.slug}`);
});

test('nothing is cut off in an open release and in the licence picker', async ({ page }) => {
    await page.goto('/');
    await page.locator('details.release', { hasText: site.release.title }).locator('summary').click();
    await expectCleanWidths(page, 'an open release');

    await page.goto('/beats');
    await page.locator('.beat-row', { hasText: site.beat.title }).getByRole('button', { name: 'Buy' }).click();
    await expect(page.locator('.licence-option').first()).toBeVisible();
    await expectCleanWidths(page, 'the licence picker');
});

test('a long beat title keeps a readable column on a tablet', async ({ page }) => {
    await page.goto('/beats');
    const row = page.locator('.beat-row', { hasText: site.beat.title });
    const title = row.locator('.beat-title');
    const keepsItsColumn = async () => {
        for (const width of [1024, 960, 1440]) {
            await page.setViewportSize({ width, height: 768 });
            await expect.poll(async () => (await title.boundingBox()).width, { message: `title column at ${width}px` }).toBeGreaterThanOrEqual(192);
            await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), { message: `sideways scroll at ${width}px` }).toBeLessThanOrEqual(0);
        }
    };
    await keepsItsColumn();
    await row.getByRole('button', { name: `Play “${site.beat.title}”` }).click();
    await expect(row.locator('.beat-progress')).toBeVisible();
    await keepsItsColumn();
    await expectCleanWidths(page, 'a playing long beat');
});

test('a long beat does not scroll a French tablet page sideways without online checkout', async ({ page }) => {
    await signIn(page);
    const checkout = (enabled) => page.request.put('/api/admin/settings/checkout', { data: { enabled } });
    expect((await checkout(false)).ok()).toBe(true);
    try {
        await page.setViewportSize({ width: 960, height: 768 });
        await page.goto('/fr/beats');
        await expect(page.locator('.beat-row', { hasText: site.beat.title })).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        await expect.poll(() => page.locator('.beat-table').evaluate((table) => table.getBoundingClientRect().right - table.parentElement.getBoundingClientRect().right)).toBeLessThanOrEqual(0);
    } finally {
        await checkout(true);
    }
});

for (const javaScriptEnabled of [true, false]) {
    test.describe(javaScriptEnabled ? 'with JavaScript' : 'without JavaScript', () => {
        test.use({ javaScriptEnabled });

        for (const path of ['/beats', '/fr/beats']) {
            test(`long tags stay inside their column of the filter bar on ${path}`, async ({ page }) => {
                await page.goto(path);
                await expect(page.locator('.beat-filter-actions [type=submit]')).toHaveCount(javaScriptEnabled ? 0 : 1);
                await page.locator('.chip span').first().evaluate((tag) => { tag.textContent = '漢'.repeat(24); });
                await page.evaluate(() => document.fonts.ready);
                for (const width of [960, 1024, 320]) {
                    await page.setViewportSize({ width, height: 768 });
                    if (width >= 960) await expect.poll(() => page.evaluate(measureLayout), { message: `layout at ${width}px` }).toEqual([]);
                    await expect.poll(() => page.locator('.beat-filter-tags').evaluate((column) => {
                        const edge = column.getBoundingClientRect();
                        const right = Math.min(edge.right, document.documentElement.clientWidth);
                        return [...column.querySelectorAll('.chip')].filter((chip) => chip.getBoundingClientRect().right > right + 1 || chip.scrollWidth > chip.clientWidth + 1).length;
                    }), { message: `chips out of the tags column at ${width}px` }).toBe(0);
                }
                await page.close();
            });
        }
    });
}

test('nothing is cut off on a contact form for a long offer', async ({ page }) => {
    await expectCleanLayout(page, '/contact');
    await page.goto(`/contact?topic=lessons&offer=${site.lesson.id}`);
    await expect(page.locator('.contact-offer-name')).toBeVisible();
    await page.locator('.contact-send').click();
    await expect(page.locator('#contact-name-error')).toBeVisible();
    await expectCleanWidths(page, 'the contact form with its errors');
});

test('nothing is cut off from the order of a long beat to its withdrawal and refund', async ({ page, visitorPage }) => {
    test.slow();
    await visitorPage.goto(`/checkout/beat/${site.beat.id}?tier=${site.tier.id}`);
    await visitorPage.locator('#checkout-email').fill(`${longName('buyer', 60)}@example.com`);
    for (const kind of ['terms', 'digital-waiver', 'licence']) await visitorPage.locator(`#consent-${kind}`).check();
    await expectCleanWidths(visitorPage, 'the checkout page');
    await visitorPage.getByRole('button', { name: 'Order with obligation to pay' }).click();
    await visitorPage.getByRole('button', { name: 'Pay' }).click();
    await expect(visitorPage).toHaveURL(/\/checkout\/success\?order=/);
    await expectCleanWidths(visitorPage, 'the paid order');
    const reference = (await visitorPage.locator('.checkout-reference').textContent()).trim();

    await signIn(page);
    await page.goto('/admin/orders');
    const row = page.locator('tbody', { hasText: reference });
    await page.route(/\/api\/admin\/orders\/[0-9A-Z]{26}$/, async (route) => {
        const response = await route.fetch();
        const at = '2026-01-01T10:00:00+00:00';
        const reason = longName('reason', 200);
        await route.fulfill({ response, json: {
            ...await response.json(),
            exclusiveConflictAt: at,
            withdrawal: { receivedAt: at, name: longName('Buyer'), reason, acknowledgedAt: null },
            creditNotes: [{ id: 'long', number: '2026-0001', amountCents: 100, issuedAt: at, reason }],
            customer: { email: `${longName('buyer', 60)}@example.com`, line1: longName('Street', 120), line2: null, postalCode: '75000', city: longName('City'), state: null, country: 'FR', company: longName('Company'), vatId: null, cardCountry: 'FR' },
        } });
    });
    await row.getByRole('button', { name: 'Show details' }).click();
    await expect(row.getByRole('alert')).toBeVisible();
    await expect(row.getByRole('button', { name: 'Refund', exact: true })).toBeVisible();
    await expectCleanWidths(page, 'the detail of a long order');
    await page.setViewportSize(SIZES.phone);
    await expect.poll(() => outsideOrdersTable(row.locator('.order-detail'))).toEqual([]);
    await row.getByRole('button', { name: 'Refund', exact: true }).click();
    await page.getByRole('dialog').getByLabel('Percentage').check();
    await expectCleanWidths(page, 'the refund dialog');
});

test('nothing is cut off in a long message', async ({ page, visitorPage }) => {
    const name = longName('Visitor');
    await visitorPage.goto(`/contact?topic=beats&offer=${site.beat.id}`);
    await visitorPage.locator('#contact-name').fill(name);
    await visitorPage.locator('#contact-email').fill(`${longName('visitor', 60)}@example.com`);
    await visitorPage.locator('#contact-body').fill(longName('Hello', 300));
    await visitorPage.locator('.contact-send').click();
    await expect(visitorPage.locator('.contact-done')).toBeVisible();

    await signIn(page);
    await expect(page.locator('.dashboard__name', { hasText: name })).toBeVisible();
    await expectCleanWidths(page, 'the dashboard with a long message');
    await page.goto('/admin/messages');
    const message = page.locator('.message', { hasText: name });
    await expect(message).toBeVisible();
    await expectCleanWidths(page, 'the messages');
    await message.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(message).toHaveCount(0);
});

const MODALS = [
    ['/admin/music', () => site.release.title, 'rows__item'],
    ['/admin/lessons', () => site.lesson.title.en, 'rows__item'],
    ['/admin/production', () => longName('Service'), 'rows__item'],
    ['/admin/production', () => longName('Work'), 'rows__item'],
    ['/admin/beats', () => site.beat.title, 'beat-row'],
    ['/admin/beats', () => site.tier.name.en, 'rows__item'],
    ['/admin/links', () => longName('Link'), 'rows__item'],
];

test('nothing is cut off in the dialogs of long items', async ({ page }) => {
    test.slow();
    await signIn(page);
    for (const [path, name, row] of MODALS) {
        await page.goto(path);
        const item = page.locator(`.${row}`, { hasText: name() });
        await item.getByRole('button', { name: 'Edit' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await expectCleanWidths(page, `the dialog of ${name().slice(0, 8)} on ${path}`);
        await page.keyboard.press('Escape');
        await item.getByRole('button', { name: 'Delete' }).click();
        await expect(page.getByRole('alertdialog')).toBeVisible();
        await expectCleanWidths(page, `the deletion of ${name().slice(0, 8)} on ${path}`);
    }
});

test('nothing is cut off in the files of a long beat', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/beats');
    await page.locator('.beat-row', { hasText: site.beat.title }).getByRole('button', { name: 'Show files' }).click();
    await expectCleanWidths(page, 'the files of a beat');
});

test('nothing runs out of the files of a long beat on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await signIn(page);
    await page.goto('/admin/beats');
    const row = page.locator('.beat-row', { hasText: site.beat.title });
    const pageWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
    const outside = () => row.evaluate((card) => {
        const edge = card.getBoundingClientRect();
        return [...card.querySelectorAll('.files *')].filter((element) => {
            const { width, left, right } = element.getBoundingClientRect();
            const spills = element.clientWidth > 1 && element.scrollWidth > element.clientWidth + 1;
            return width > 1 && (spills || left < edge.left - 0.5 || right > edge.right + 0.5);
        }).map((element) => element.getAttribute('class') ?? element.tagName);
    });
    await expect(row).toBeVisible();
    const closed = await pageWidth();
    await row.getByRole('button', { name: 'Show files' }).click();
    await expect(row.locator('audio')).toBeVisible();
    expect(await outside()).toEqual([]);

    const upload = () => row.locator('input[name="file-preview"]').setInputFiles({ name: `${longName('take')}.mp3`, mimeType: 'audio/mpeg', buffer: Buffer.alloc(1024) });
    const route = '**/api/admin/beats/*/preview';
    await page.route(route, () => {});
    await upload();
    await expect(row.locator('progress')).toBeVisible();
    expect(await outside()).toEqual([]);
    await row.getByRole('button', { name: 'Cancel' }).click();
    await expect(row.locator('.slot__message')).toBeVisible();
    expect(await outside()).toEqual([]);
    await page.unroute(route);
    await page.route(route, (request) => request.fulfill({ status: 422, contentType: 'application/problem+json', body: JSON.stringify({ detail: longName('refusal') }) }));
    await upload();
    await expect(row.locator('.slot__message--error')).toBeVisible();
    expect(await outside()).toEqual([]);
    expect(await pageWidth()).toBeLessThanOrEqual(closed);
});

test('the toast of a long file name stays inside its box and closes', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/beats');
    const row = page.locator('.beat-row', { hasText: site.beat.title });
    await row.getByRole('button', { name: 'Show files' }).click();
    const toast = page.locator('[data-test="toast"]');
    const close = toast.getByRole('button', { name: 'Close' });
    const tooLarge = { name: `${longName('take', 76)}.mp3`, mimeType: 'audio/mpeg', buffer: Buffer.alloc(21 * 1024 * 1024) };
    const overflow = () => toast.evaluate((box) => {
        const edge = box.getBoundingClientRect();
        const inside = [...box.children].every((child) => {
            const { left, right, top, bottom } = child.getBoundingClientRect();
            return left >= edge.left && right <= edge.right && top >= edge.top && bottom <= edge.bottom && child.scrollWidth <= child.clientWidth + 1;
        });
        return inside && edge.left >= 0 && edge.right <= document.documentElement.clientWidth ? 0 : 1;
    });
    const refuse = () => row.locator('input[name="file-preview"]').setInputFiles(tooLarge);

    await refuse();
    await toast.hover();
    for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
        await page.setViewportSize(viewport);
        await expect.poll(overflow, { message: `toast at ${viewport.width}px`, timeout: 2000 }).toBe(0);
    }
    await close.click();
    await expect(toast).toHaveCount(0);

    await refuse();
    await close.press('Enter');
    await expect(toast).toHaveCount(0);
});

test('nothing is cut off on the links and videos tabs of the music page', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/music');
    for (const tab of ['Videos', 'Social links', 'Texts']) {
        await page.getByRole('button', { name: tab, exact: true }).click();
        await expectCleanWidths(page, `the tab ${tab} of the music page`);
    }
});

test.describe('in French', () => {
    test.use({ locale: 'fr-FR' });

    test('nothing is cut off in the unsaved changes question', async ({ page }) => {
        await signIn(page);
        await page.goto('/admin/legal');
        await page.locator('textarea[name="body-fr"]').fill('Brouillon');
        await page.getByRole('tab').nth(1).click();
        await expect(page.getByRole('alertdialog', { name: 'Modifications non enregistrées' })).toBeVisible();
        await expectCleanWidths(page, 'the unsaved changes question');
    });
});
