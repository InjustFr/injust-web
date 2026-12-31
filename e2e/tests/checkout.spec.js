import { expect, test } from './support/test.js';
import { outsideOrdersTable, SIZES } from './support/layout.js';
import { signIn } from './support/session.js';

const IDENTITY = {
    name: 'Demo Artist',
    businessForm: 'EI',
    siren: '123456782',
    address: "1 rue de l'Exemple, 75000 Paris",
    email: 'demo@example.com',
    phone: '+33 1 23 45 67 89',
    publicationDirector: 'Demo Artist',
    mediatorName: 'Demo Mediator',
    mediatorUrl: 'https://mediator.example.com',
    hostName: 'Demo Host',
    hostAddress: "2 avenue de l'Hébergeur, 75000 Paris",
    hostPhone: '+33 1 98 76 54 32',
};

async function configure(page, { checkout, lessons = true }) {
    await page.request.put('/api/admin/settings/legal-identity', { data: IDENTITY });
    await page.request.put('/api/admin/settings/sections', { data: { lessons, production: false, beats: false } });
    const response = await page.request.put('/api/admin/settings/checkout', { data: { enabled: checkout } });
    expect(response.ok()).toBe(true);
}

async function fillOrder(visitorPage) {
    await visitorPage.goto('/lessons');
    await visitorPage.locator('.offer').first().getByRole('link', { name: 'Book & pay' }).click();
    await expect(visitorPage).toHaveURL(/\/checkout\/lesson\//);

    const submit = visitorPage.getByRole('button', { name: 'Order with obligation to pay' });
    await expect(submit).toBeDisabled();
    await visitorPage.locator('#checkout-email').fill('buyer@example.com');
    for (const kind of ['terms', 'early-start', 'pro-rata']) {
        const box = visitorPage.locator(`#consent-${kind}`);
        await expect(box).not.toBeChecked();
        await box.check();
    }
    await expect(submit).toBeEnabled();

    return submit;
}

async function startOrder(visitorPage) {
    await (await fillOrder(visitorPage)).click();
    await expect(visitorPage).toHaveURL(/\/_fake-checkout\//);
}

test.afterAll(async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();
    await signIn(page);
    await configure(page, { checkout: false, lessons: false });
    await context.close();
});

test('a visitor books a lesson and pays, the admin sees the paid order with its invoice and consents', async ({ page, visitorPage, browser, baseURL }) => {
    await signIn(page);
    await configure(page, { checkout: true });

    await startOrder(visitorPage);
    await visitorPage.getByRole('button', { name: 'Pay' }).click();
    await expect(visitorPage).toHaveURL(/\/checkout\/success\?order=/);
    await expect(visitorPage.locator('.checkout-state')).toContainText('Payment confirmed');
    const reference = (await visitorPage.locator('.checkout-reference').textContent()).trim();
    expect(reference).toMatch(/^INJ-[0-9A-Z]{6}$/);

    await page.goto('/admin/orders');
    const row = page.locator('tbody', { hasText: reference });
    await expect(row).toContainText('Paid');
    const table = page.locator('.orders-table');
    const scrollWidth = () => table.evaluate((box) => box.scrollWidth);
    const closedWidth = await scrollWidth();
    await row.getByRole('button', { name: 'Show details' }).click();
    await expect(row).toContainText(/Format: (At your home|At the teacher's|Online)/);
    expect(await scrollWidth()).toBe(closedWidth);
    await page.setViewportSize(SIZES.phone);
    const detail = row.locator('.order-detail');
    await expect.poll(() => outsideOrdersTable(detail)).toEqual([]);
    await table.evaluate((box) => { box.scrollLeft = box.scrollWidth; });
    expect(await table.evaluate((box) => box.scrollLeft)).toBeGreaterThan(0);
    await expect.poll(() => outsideOrdersTable(detail)).toEqual([]);
    await page.setViewportSize(SIZES.desktop);
    await expect(row).toContainText(/Invoice \d{4}-\d{4}/);
    await expect(row).toContainText('buyer@example.com');
    await expect(row).toContainText('I expressly request that the service starts');
    await expect(row).toContainText('Sent on');

    const href = await row.getByRole('link', { name: 'Open invoice' }).getAttribute('href');
    const invoice = await page.request.get(href);
    expect(invoice.status()).toBe(200);
    expect(invoice.headers()['content-type']).toContain('application/pdf');
    expect((await invoice.body()).subarray(0, 4).toString()).toBe('%PDF');

    const context = await browser.newContext({ baseURL, locale: 'fr-FR' });
    const french = await context.newPage();
    await signIn(french);
    await french.goto('/admin/orders');
    const frenchRow = french.locator('tbody', { hasText: reference });
    await frenchRow.getByRole('button', { name: 'Voir le détail' }).click();
    await expect(frenchRow).toContainText(/Format\s: (À domicile|Chez le professeur|En ligne)/);
    await context.close();
});

test('a price raised while the checkout page is open is announced, then charged after a reload', async ({ page, visitorPage }) => {
    await signIn(page);
    await configure(page, { checkout: true });
    const submit = await fillOrder(visitorPage);

    const offerId = new URL(visitorPage.url()).pathname.split('/').pop();
    const { offers } = await (await page.request.get('/api/admin/lessons')).json();
    const offer = offers.find((candidate) => candidate.id === offerId);
    const reprice = async (cents) => {
        const response = await page.request.put(`/api/admin/lessons/offers/${offerId}`, { data: { ...offer, price: { ...offer.price, cents } } });
        expect(response.ok()).toBe(true);
    };

    try {
        await reprice(offer.price.cents + 1550);
        await visitorPage.setViewportSize({ width: 375, height: 800 });
        await submit.click();
        const alert = visitorPage.getByRole('alert').filter({ hasText: 'The price changed' });
        await expect(alert).toBeFocused();
        await expect(submit).toBeEnabled();
        await expect(visitorPage.locator('#checkout-email')).toHaveValue('buyer@example.com');
        await expect(visitorPage.locator('#consent-terms')).toBeChecked();
        expect(await visitorPage.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

        await visitorPage.reload();
        const euros = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' }).format((offer.price.cents + 1550) / 100);
        await expect(visitorPage.locator('.checkout-price')).toHaveText(euros.replace(/\.00$/, ''));
        await startOrder(visitorPage);
    } finally {
        await reprice(offer.price.cents);
    }
});

test('the email error moves nothing and costs no tap on a consent box', async ({ page, visitorPage }) => {
    await signIn(page);
    await configure(page, { checkout: true });
    const email = visitorPage.locator('#checkout-email');
    const error = visitorPage.locator('#checkout-email-error');
    const terms = visitorPage.locator('#consent-terms');
    const below = () => visitorPage.evaluate(() => [...document.querySelectorAll('.checkout-consent, .checkout-terms, .checkout-submit')]
        .map((element) => Math.round(element.getBoundingClientRect().top + window.scrollY)));

    for (const [lessons, width] of [['/lessons', 375], ['/fr/lessons', 375], ['/lessons', 1280], ['/fr/lessons', 1280]]) {
        await visitorPage.setViewportSize({ width, height: 800 });
        await visitorPage.goto(lessons);
        await visitorPage.locator('.offer a[href*="/checkout/"]').first().click();
        await expect(visitorPage).toHaveURL(/\/checkout\/lesson\//);
        await expect(email).toBeVisible();
        const places = await below();

        await email.fill('joe');
        await terms.click();
        await expect(terms).toBeChecked();
        await expect(error).toBeVisible();
        expect(await below()).toEqual(places);

        await email.fill('joe@punk.test');
        const earlyStart = visitorPage.locator('#consent-early-start');
        await earlyStart.click();
        await expect(earlyStart).toBeChecked();
        await expect(error).toBeHidden();
        expect(await below()).toEqual(places);
        expect(await visitorPage.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
});

test('cancelling on the payment page places no order', async ({ page, visitorPage }) => {
    await signIn(page);
    await configure(page, { checkout: true });

    await startOrder(visitorPage);
    await visitorPage.getByRole('link', { name: 'Cancel' }).click();
    await expect(visitorPage).toHaveURL(/\/checkout\/cancel\?order=/);
    await expect(visitorPage.getByText('Nothing was charged')).toBeVisible();
    await expect(visitorPage.getByRole('link', { name: 'Back to the offer' })).toBeVisible();
});

test('with checkout off there is no Book & pay and the checkout page is a 404', async ({ page, visitorPage }) => {
    await signIn(page);
    await configure(page, { checkout: true });
    await visitorPage.goto('/lessons');
    const path = await visitorPage.locator('.offer').first().getByRole('link', { name: 'Book & pay' }).getAttribute('href');

    await configure(page, { checkout: false });
    await visitorPage.goto('/lessons');
    await expect(visitorPage.getByRole('link', { name: 'Contact me' }).first()).toBeVisible();
    await expect(visitorPage.getByRole('link', { name: 'Book & pay' })).toHaveCount(0);
    expect((await visitorPage.goto(path)).status()).toBe(404);
});

test('a visitor withdraws from the footer link, the admin sees it and refunds pro-rata with a credit note', async ({ page, visitorPage }) => {
    await signIn(page);
    await configure(page, { checkout: true });

    await startOrder(visitorPage);
    await visitorPage.getByRole('button', { name: 'Pay' }).click();
    await expect(visitorPage).toHaveURL(/\/checkout\/success\?order=/);
    const reference = (await visitorPage.locator('.checkout-reference').textContent()).trim();

    await visitorPage.getByRole('link', { name: 'Withdraw from a contract here' }).click();
    await expect(visitorPage).toHaveURL(/\/withdrawal$/);
    await visitorPage.locator('#withdrawal-reference').fill(reference.toLowerCase());
    await visitorPage.locator('#withdrawal-email').fill('Buyer@Example.com');
    await visitorPage.locator('#withdrawal-name').fill('Buyer Example');
    await visitorPage.locator('#withdrawal-reason').fill('Changed my mind.');
    await visitorPage.getByRole('button', { name: 'Continue' }).click();
    await expect(visitorPage.getByText(reference, { exact: true })).toBeVisible();
    await visitorPage.getByRole('button', { name: 'Confirm my withdrawal' }).click();
    await expect(visitorPage.getByRole('heading', { name: 'Withdrawal received' })).toBeVisible();
    await expect(visitorPage.getByText(/Received on .+ at \d{1,2}:\d{2}/)).toBeVisible();
    await expect(visitorPage.getByText(/An acknowledgement has been sent/)).toBeVisible();

    await page.goto('/admin/orders');
    const row = page.locator('tbody', { hasText: reference });
    await expect(row).toContainText('Withdrawn');
    await row.getByRole('button', { name: 'Show details' }).click();
    await expect(row).toContainText('Buyer Example');
    await expect(row).toContainText('Changed my mind.');
    await expect(row).toContainText('Acknowledgement sent on');

    await row.getByRole('button', { name: 'Refund', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Percentage').check();
    await dialog.getByLabel('Percentage refunded').fill('50');
    await dialog.getByRole('button', { name: 'Use this amount' }).click();
    await dialog.getByLabel('Reason').fill('Two sessions given.');
    await dialog.getByRole('button', { name: /^Refund / }).click();
    await expect(dialog).toBeHidden();

    await page.goto('/admin/orders');
    const refunded = page.locator('tbody', { hasText: reference });
    await refunded.getByRole('button', { name: 'Show details' }).click();
    await expect(refunded).toContainText(/Credit note \d{4}-\d{4}/);
    await expect(refunded).toContainText('Refunded:');

    const id = await refunded.locator('a[href*="/credit-notes/"]').first().getAttribute('href');
    const pdf = await page.request.get(id);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()['content-type']).toContain('application/pdf');
    expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF');

    const listing = await (await page.request.get('/api/admin/orders')).json();
    const order = (listing.items ?? listing).find((candidate) => candidate.reference === reference);
    const detail = await (await page.request.get(`/api/admin/orders/${order.id}`)).json();
    expect(detail.creditNotes).toHaveLength(1);
    const tooMuch = await page.request.post(`/api/admin/orders/${order.id}/refunds`, { data: { amountCents: detail.amountCents, reason: 'replay' } });
    expect(tooMuch.status()).toBe(422);
    const after = await (await page.request.get(`/api/admin/orders/${order.id}`)).json();
    expect(after.creditNotes).toHaveLength(1);
});
