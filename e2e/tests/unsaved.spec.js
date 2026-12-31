import { expect, test } from './support/test.js';
import { signIn } from './support/session.js';

const question = (page) => page.getByRole('alertdialog', { name: 'Unsaved changes' });
const answer = (page, name) => question(page).getByRole('button', { name }).click();
const section = (page, name) => page.locator('.admin__nav').getByRole('link', { name });
const back = (page) => page.evaluate(() => window.history.back());

test('leaving a page with unsaved text asks first, by a link and by Back', async ({ page }) => {
    await signIn(page);
    await section(page, 'Music').click();
    await expect(page).toHaveURL('/admin/music');
    await section(page, 'Lessons').click();
    const intro = page.locator('textarea[name="intro-fr"]');
    const saved = await intro.inputValue();
    await intro.fill(`${saved} brouillon`);

    await section(page, 'Music').click();
    await expect(question(page).getByRole('button', { name: 'Keep editing' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(question(page)).toHaveCount(0);
    await expect(section(page, 'Music')).toBeFocused();
    await expect(page).toHaveURL('/admin/lessons');

    await page.getByRole('button', { name: 'New offer' }).click();
    await back(page);
    await answer(page, 'Keep editing');
    await expect(page.getByRole('dialog', { name: 'New offer' })).toBeVisible();
    await page.keyboard.press('Escape');

    await intro.focus();
    await back(page);
    await expect(question(page)).toBeVisible();
    await back(page);
    await expect(page).toHaveURL('/admin/lessons');
    await expect(question(page)).toHaveCount(1);
    await answer(page, 'Keep editing');
    await expect(intro).toBeFocused();
    await expect(intro).toHaveValue(`${saved} brouillon`);
    await expect(page).toHaveURL('/admin/lessons');

    const warnings = [];
    page.once('dialog', (dialog) => { warnings.push(dialog.type()); dialog.dismiss(); });
    await page.evaluate(() => window.location.reload());
    await expect.poll(() => warnings).toEqual(['beforeunload']);

    await back(page);
    await answer(page, 'Discard changes');
    await expect(page).toHaveURL('/admin/music');
    await section(page, 'Lessons').click();
    await expect(intro).toHaveValue(saved);
    await intro.fill('x');
    await intro.fill(saved);
    await section(page, 'Music').click();
    await expect(page).toHaveURL('/admin/music');
});

test('switching a Music tab or a legal document with unsaved text asks first', async ({ page }) => {
    await signIn(page);
    await section(page, 'Music').click();
    const tab = (name) => page.locator('.music-page__tabs').getByRole('button', { name });
    await tab('Videos').click();
    await page.locator('.music-page input').first().fill('https://youtu.be/dQw4w9WgXcQ');
    await tab('Videos').click();
    await expect(question(page)).toHaveCount(0);
    await tab('Texts').click();
    await answer(page, 'Keep editing');
    await expect(tab('Videos')).toHaveAttribute('aria-pressed', 'true');
    await tab('Texts').click();
    await answer(page, 'Discard changes');
    await expect(tab('Texts')).toHaveAttribute('aria-pressed', 'true');

    await section(page, 'Legal texts').click();
    const tabs = page.getByRole('tab');
    const french = page.locator('textarea[name="body-fr"]');
    const saved = await french.inputValue();
    await french.fill('Brouillon');
    await tabs.nth(1).click();
    await answer(page, 'Keep editing');
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(french).toHaveValue('Brouillon');
    await tabs.nth(1).click();
    await answer(page, 'Discard changes');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await tabs.nth(0).click();
    await expect(french).toHaveValue(saved);
});

test('an expired session reaches the sign-in page without a question', async ({ page }) => {
    await signIn(page);
    await section(page, 'Lessons').click();
    const intro = page.locator('textarea[name="intro-fr"]');
    await intro.fill('Texte tapé après expiration');
    await page.context().clearCookies();
    await intro.locator('xpath=ancestor::form').getByRole('button', { name: 'Save' }).click();
    await expect(page.locator('input[name="username"]')).toBeVisible();
});
