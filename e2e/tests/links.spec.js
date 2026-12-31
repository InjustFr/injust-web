import { expect, test } from './support/test.js';
import { signIn } from './support/session.js';

const LABEL = 'E2E Target';
const TARGET = 'https://e2e-target.example/landing';
const SEO_TITLE = 'E2E Contact Title';
const PIXEL = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test('a visitor clicks a link on the home page, it is counted and lands on the target', async ({ page, visitorPage }) => {
    await signIn(page);
    await page.goto('/admin/links');
    await expect(page.locator('.public-url__link')).toHaveText(new URL('/#links', page.url()).href);
    await page.getByRole('button', { name: 'New link' }).click();
    await page.locator('input[name="label-en"]').fill(LABEL);
    await page.locator('input[name="label-fr"]').fill(LABEL);
    await page.locator('input[name="url"]').fill(TARGET);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.locator('.rows__label', { hasText: LABEL })).toBeVisible();

    await visitorPage.goto('/');
    await visitorPage.locator('.hero').getByRole('link', { name: 'Links', exact: true }).click();
    await expect(visitorPage).toHaveURL(/#links$/);
    const links = visitorPage.locator('#links');
    await expect(links.getByRole('heading', { name: 'Listen', exact: true })).toBeInViewport();
    const redirect = visitorPage.waitForResponse((response) => response.url().includes('/go/'));
    await links.getByRole('link', { name: LABEL }).click();
    const response = await redirect;
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe(TARGET);

    await page.reload();
    await expect(page.locator('.rows', { hasText: LABEL })).toContainText('1 click');
});

test('the admin sets the contact SEO title and the page shows it', async ({ page, visitorPage }) => {
    await signIn(page);
    await page.goto('/admin/seo');
    const contact = page.locator('.page-section', { has: page.getByRole('heading', { name: 'Contact', exact: true }) });
    await contact.locator('input[name="title-en"]').fill(SEO_TITLE);
    await contact.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(contact.locator('.seo__preview-url').last()).toHaveText(`${new URL(page.url()).host}/contact`);
    await expect(page.getByText('Saved.').first()).toBeVisible();

    await visitorPage.goto('/contact');
    await expect(visitorPage).toHaveTitle(SEO_TITLE);
});

test('text not saved yet stays in an SEO card when its image is uploaded', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/seo');
    const lessons = page.locator('.page-section', { has: page.getByRole('heading', { name: 'Lessons', exact: true }) });
    await lessons.locator('input[name="title-en"]').fill('Not saved yet');
    await lessons.locator('input[type="file"]').setInputFiles({ name: 'share.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL, 'base64') });
    await expect(lessons.locator('.seo__image-preview')).toBeVisible();
    await expect(lessons.locator('input[name="title-en"]')).toHaveValue('Not saved yet');
});

test('the 404 page keeps the site layout', async ({ visitorPage }) => {
    const response = await visitorPage.goto('/fr/nulle-part');
    expect(response.status()).toBe(404);
    await expect(visitorPage.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(visitorPage.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(visitorPage.locator('header')).toBeVisible();
});
