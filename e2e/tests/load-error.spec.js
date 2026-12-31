import { expect, test } from './support/test.js';
import { ADMIN_PAGES } from './support/admin-pages.js';
import { signIn } from './support/session.js';

const API = '**/api/admin/**';

const answer500 = (route) => route.fulfill({ status: 500, body: '' });
const title = (page) => page.locator('#main h1');
const failure = (page) => page.locator('#main').getByRole('alert');
const retry = (page) => page.getByRole('button', { name: 'Try again' });
const tab = (page, name) => page.getByRole('navigation').getByRole('link', { name });

async function expectFailure(page, message = 'This page could not be loaded.') {
    await expect(failure(page)).toHaveCount(1);
    await expect(failure(page)).toContainText(message);
    await expect(title(page)).toHaveCount(0);
}

async function expectPage(page) {
    await expect(title(page)).toBeVisible();
    await expect(failure(page)).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
    await signIn(page);
    await expect(title(page)).toBeVisible();
});

test('every admin page that cannot load says so and offers to try again', async ({ page }) => {
    await page.route(API, answer500);
    for (const path of ADMIN_PAGES) {
        await page.goto(path);
        await expectFailure(page);
        await expect(retry(page)).toBeVisible();
    }
});

for (const [path, url] of [['/admin/', '**/api/admin/music'], ['/admin/orders', '**/api/admin/orders/totals*']]) {
    test(`one failed request shows one error instead of ${path}`, async ({ page }) => {
        await page.route(url, answer500);
        await page.goto(path);
        await expectFailure(page);
    });
}

test('a failed page replaces the previous one and can be tried again with the keyboard', async ({ page }) => {
    await page.goto('/admin/links');
    await expectPage(page);
    await page.evaluate(() => { window.sameDocument = true; });
    await page.route(API, (route) => route.abort());
    await tab(page, 'Music').click();
    await expectFailure(page);

    for (const key of ['Enter', 'Space']) {
        await page.locator('#main').focus();
        await page.keyboard.press('Tab');
        await expect(retry(page)).toBeFocused();
        const failed = page.waitForEvent('requestfailed');
        await page.keyboard.press(key);
        await failed;
        await expectFailure(page);
        await expect(page.locator('#main')).toBeFocused();
    }

    await tab(page, 'Links').click();
    await expectPage(page);
    await page.goBack();
    await expectFailure(page);

    await page.unroute(API);
    await retry(page).press('Enter');
    await expectPage(page);
    await expect(page.locator('#main')).toBeFocused();
    expect(await page.evaluate(() => window.sameDocument)).toBe(true);
});

for (const next of ['Links', 'SEO']) {
    test(`the late failure of a page left for ${next} stays silent`, async ({ page }) => {
        await page.goto('/admin/seo');
        await expectPage(page);
        const held = [];
        await page.route('**/api/admin/music', (route) => held.push(route));
        await tab(page, 'Music').click();
        await expect.poll(() => held.length).toBe(1);
        await tab(page, next).click();
        await expect(page).toHaveURL(new RegExp(`/admin/${next.toLowerCase()}$`));
        await expectPage(page);
        const failed = page.waitForEvent('requestfailed');
        await held[0].abort();
        await failed;
        await page.evaluate(() => new Promise((done) => setTimeout(done, 100)));
        await expectPage(page);
    });
}

function loggedStacks(page) {
    const stacks = [];
    page.on('console', async (message) => {
        if (message.type() !== 'error' || message.args().length === 0) return;
        const stack = await message.args()[0].evaluate((value) => (value instanceof Error ? value.stack : null));
        if (stack) stacks.push(stack);
    });

    return stacks;
}

for (const [cause, response, stack] of [
    ['a failed request', { status: 500, contentType: 'application/problem+json', body: '{"title":"Boom"}' }, /^Error: Boom\n\s+at /],
    ['a programming mistake', { status: 200, contentType: 'application/json', body: 'null' }, /^TypeError: .*\n\s+at /],
]) {
    test(`the console shows the error of ${cause}, once per failure screen`, async ({ page }) => {
        const stacks = loggedStacks(page);
        await page.route('**/api/admin/links', (route) => route.fulfill(response));
        await page.goto('/admin/links');
        await expectFailure(page);
        await expect.poll(() => stacks).toEqual([expect.stringMatching(stack)]);

        await retry(page).click();
        await expect.poll(() => stacks.length).toBe(2);
        await expectFailure(page);
        expect(stacks).toEqual([expect.stringMatching(stack), expect.stringMatching(stack)]);
    });
}

test('a failed save keeps the page', async ({ page }) => {
    await page.goto('/admin/legal');
    await expectPage(page);
    await page.route(API, answer500);
    await page.locator('textarea[name="body-en"]').press('a');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.locator('.toast')).toBeVisible();
    await expectPage(page);
});

test.describe('in French', () => {
    test.use({ locale: 'fr-FR' });

    test('the load error is in French', async ({ page }) => {
        await page.route(API, answer500);
        await page.goto('/admin/music');
        await expectFailure(page, 'Impossible de charger cette page.');
        await expect(page.getByRole('button', { name: 'Réessayer' })).toBeVisible();
    });
});
