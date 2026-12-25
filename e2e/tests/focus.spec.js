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
    await down.press('Enter');

    await expect(page.locator('.rows__item').last()).toContainText(NAMES[1]);
    await expect(down).toBeFocused();
    await expect(down).toBeDisabled();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('toast')).toHaveCount(0);
});

test('a saved dialog gives the keyboard focus back to the button that opened it', async ({ page }) => {
    await button(page, NAMES[2], 'Edit').press('Enter');
    await page.getByRole('dialog').locator('input[name="url"]').press('Enter');

    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(button(page, NAMES[2], 'Edit')).toBeFocused();
});
