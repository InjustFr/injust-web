import { expect, test } from './support/test.js';
import { signIn } from './support/session.js';

const NAMES = ['E2E Focus One', 'E2E Focus Two', 'E2E Focus Three'];

const rowOf = (page, name) => page.locator('.rows__item', { hasText: name });
const button = (page, name, label) => rowOf(page, name).getByRole('button', { name: label });

test.beforeEach(async ({ page }) => {
    await signIn(page);
    for (const label of NAMES) {
        const added = await page.request.post('/api/admin/links', { data: { label: { fr: label, en: label }, url: 'https://focus.example/page', icon: null, highlighted: false, visible: true } });
        expect(added.ok()).toBe(true);
    }
    await page.goto('/admin/links');
});

test.afterEach(async ({ page }) => {
    const links = await (await page.request.get('/api/admin/links')).json();
    for (const { id } of links.filter(({ label }) => NAMES.includes(label.en))) await page.request.delete(`/api/admin/links/${id}`);
});

test('deleting a link gives the keyboard focus to the same button of the link that takes its place', async ({ page }) => {
    await button(page, NAMES[0], 'Delete').press('Enter');
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete', exact: true }).press('Enter');

    await expect(rowOf(page, NAMES[0])).toHaveCount(0);
    await expect(button(page, NAMES[1], 'Delete')).toBeFocused();
});

test('a link moved to the end keeps the keyboard focus on its stopped arrow, which ignores Enter', async ({ page }) => {
    const down = button(page, NAMES[1], 'Move down');
    const orders = [];
    page.on('request', (request) => {
        if (request.url().endsWith('/api/admin/links/order')) orders.push(request.method());
    });
    await down.press('Enter');

    await expect(page.locator('.rows__item').last()).toContainText(NAMES[1]);
    await expect(down).toBeFocused();
    await expect(down).toBeDisabled();
    await page.keyboard.press('Enter');
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 500)));
    expect(orders).toHaveLength(1);
});

test('a saved dialog gives the keyboard focus back to the button that opened it', async ({ page }) => {
    await button(page, NAMES[2], 'Edit').press('Enter');
    await page.getByRole('dialog').locator('input[name="url"]').press('Enter');

    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(button(page, NAMES[2], 'Edit')).toBeFocused();
});

async function rowControls(page) {
    await expect(rowOf(page, NAMES[2])).toBeVisible();

    return page.locator('.rows__item :is(a[href], button)').all();
}

test('Tab goes through every button of every link and leaves the last one', async ({ page }) => {
    const controls = await rowControls(page);
    await controls[0].focus();
    for (const control of controls.slice(1)) {
        await page.keyboard.press('Tab');
        await expect(control).toBeFocused();
    }

    await page.keyboard.press('Tab');
    await expect(page.getByRole('tooltip')).toHaveCount(0);
    await expect(controls.at(-1)).not.toBeFocused();
});

test('Shift+Tab goes back through every button of every link and leaves the list', async ({ page }) => {
    const controls = await rowControls(page);
    await controls.at(-1).focus();
    for (const control of controls.slice(0, -1).reverse()) {
        await page.keyboard.press('Shift+Tab');
        await expect(control).toBeFocused();
    }

    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('button', { name: 'New link' })).toBeFocused();
});
