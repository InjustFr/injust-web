export default async ({ expect, page, signIn, visitor, shot, mails, clearMails }) => {
    const failed = [];
    const step = async (name, fn) => {
        try {
            await fn();
            console.log(`ok   ${name}`);
        } catch (error) {
            failed.push(name);
            console.log(`FAIL ${name}: ${error.message.split('\n').slice(0, 3).join(' | ')}`);
            await shot(`FAIL-${name}`).catch(() => {});
        }
    };
    const settle = () => page.waitForTimeout(500);
    const dialog = () => page.getByRole('dialog');
    const closeDialog = async () => {
        await page.keyboard.press('Escape');
        await expect(dialog()).toHaveCount(0);
    };
    const nav = (name) => page.getByRole('link', { name: new RegExp(`^${name}( \\d+)?$`) }).first();
    const identity = {
        name: 'Demo Artist', businessForm: 'EI', siren: '123456782', address: "1 rue de l'Exemple, 75000 Paris",
        email: 'demo@example.com', phone: '+33 1 23 45 67 89', publicationDirector: 'Demo Artist',
        mediatorName: 'Demo Mediator', mediatorUrl: 'https://mediator.example.com',
        hostName: 'Demo Host', hostAddress: "2 avenue de l'Hébergeur, 75000 Paris", hostPhone: '+33 1 98 76 54 32',
    };
    const { deflateSync } = await import('node:zlib');
    const crc = (buffer) => {
        let c = ~0;
        for (const byte of buffer) {
            c ^= byte;
            for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
        }
        return ~c >>> 0;
    };
    const chunk = (type, data) => {
        const body = Buffer.concat([Buffer.from(type), data]);
        const head = Buffer.alloc(4);
        head.writeUInt32BE(data.length);
        const tail = Buffer.alloc(4);
        tail.writeUInt32BE(crc(body));
        return Buffer.concat([head, body, tail]);
    };
    const size = 96;
    const header = Buffer.alloc(13);
    header.writeUInt32BE(size, 0);
    header.writeUInt32BE(size, 4);
    header.set([8, 2, 0, 0, 0], 8);
    const rows = Buffer.concat(Array.from({ length: size }, (_, y) => Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: size * 3 }, (_, i) => (i % 3 === 0 ? y * 2 : i % 3 === 1 ? 120 : 200)))])));
    const png = { name: 'tour.png', mimeType: 'image/png', buffer: Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]) };
    let reference = '';
    const mp3 = { name: 'tour.mp3', mimeType: 'audio/mpeg', buffer: Buffer.concat(Array.from({ length: 380 }, () => Buffer.concat([Buffer.from([0xff, 0xfb, 0x90, 0x00]), Buffer.alloc(413)]))) };

    const guest = await visitor();
    await step('public-home', async () => {
        await guest.goto('/');
        await expect(guest.locator('html')).toHaveAttribute('lang', 'en');
        await expect(guest.getByRole('link', { name: 'Skip to content' })).toBeAttached();
        await expect(guest.locator('.hero-photo, .hero-frame').first()).toBeVisible();
        await expect(guest.locator('.hero-release')).toBeVisible();
        await expect(guest.locator('details.release')).toHaveCount(4);
        await expect(guest.locator('.hero-actions')).toBeVisible();
        await expect(guest.locator('#links')).toBeAttached();
        await expect(guest.locator('footer')).toContainText('Contact');
        await expect(guest.getByRole('link', { name: 'Withdraw from a contract here' })).toBeVisible();
        await expect(guest.locator('a.nav-section')).toHaveCount(0);
        await shot('01-home', guest);
    });
    await step('public-release-card', async () => {
        await guest.locator('details.release').first().locator('summary').click();
        await expect(guest.locator('details.release[open]')).toBeVisible();
        await expect(guest.locator('details.release[open]').getByRole('link', { name: /All platforms|Pre-save/ })).toBeVisible();
        await shot('02-release-open', guest);
    });
    await step('public-listen', async () => {
        await guest.goto('/listen/white-men-are-the-issue');
        await expect(guest.getByRole('heading', { name: 'White Men are the Issue' })).toBeVisible();
        await expect(guest.locator('.listen-platforms')).toBeVisible();
        await shot('03-listen', guest);
        expect((await guest.request.get('/latest-music', { maxRedirects: 0 })).status()).toBe(302);
        expect((await guest.request.get('/listen/white-men-are-the-issue/deezer', { maxRedirects: 0 })).status()).toBe(302);
    });
    await step('public-language', async () => {
        await guest.goto('/fr');
        await expect(guest.locator('html')).toHaveAttribute('lang', 'fr');
        await shot('04-home-fr', guest);
    });
    await step('public-closed-sections-404', async () => {
        for (const path of ['/lessons', '/production', '/beats']) expect((await guest.goto(path)).status()).toBe(404);
        await expect(guest.getByText('Nothing here')).toBeVisible();
        await expect(guest.getByRole('link', { name: 'Back to the home page' })).toBeVisible();
        await shot('05-404', guest);
    });
    await step('public-contact-validation', async () => {
        await guest.goto('/contact');
        await expect(guest.locator('#contact-name')).toBeVisible();
        await guest.locator('.contact-send').click();
        await shot('06-contact-empty', guest);
    });
    await step('public-withdrawal-page', async () => {
        await guest.goto('/withdrawal');
        await expect(guest.getByText('Right of withdrawal')).toBeVisible();
        await shot('07-withdrawal', guest);
    });
    await step('public-legal', async () => {
        for (const kind of ['mentions', 'privacy']) {
            await guest.goto(`/legal/${kind}`);
            await expect(guest.locator('.legal-body')).toBeVisible();
        }
        await shot('08-legal', guest);
        expect((await guest.request.get('/robots.txt')).status()).toBe(200);
        expect((await guest.request.get('/sitemap.xml')).status()).toBe(200);
        expect((await guest.request.get('/nowhere')).status()).toBe(404);
    });

    await signIn();
    await step('admin-dashboard', async () => {
        await expect(page.getByText('Launch checklist')).toBeVisible();
        await expect(page.getByText('Open messages')).toBeVisible();
        await expect(page.getByText('Sections', { exact: true }).first()).toBeVisible();
        for (const tab of ['Dashboard', 'Music', 'Lessons', 'Production', 'Beats', 'Links', 'SEO', 'Orders', 'Messages', 'Settings', 'Legal texts']) await expect(nav(tab)).toBeVisible();
        await expect(page.getByRole('link', { name: 'Public site' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
        await shot('10-dashboard');
    });
    await step('admin-settings', async () => {
        await nav('Settings').click();
        await page.waitForLoadState('networkidle');
        for (const label of ['Guitar lessons', 'Production services', 'Beats store', 'Online checkout']) await expect(page.getByRole('switch', { name: label })).toBeVisible();
        for (const [name, value] of Object.entries(identity)) {
            await page.locator(`input[name="${name}"]`).fill(value);
            await expect(page.locator(`input[name="${name}"]`)).toHaveValue(value);
        }
        const first = page.locator('input[name="name"]');
        await first.locator('xpath=ancestor::form').getByRole('button', { name: 'Save' }).click();
        await expect(page.getByText('Saved.').first()).toBeVisible();
        await page.locator('input[name="contactEmail"]').fill('louis@injust.test');
        await page.locator('input[name="contactEmail"]').locator('xpath=ancestor::form').getByRole('button', { name: 'Save' }).click();
        await expect(page.getByText('Saved.').first()).toBeVisible();
        await shot('11-settings');
    });
    await step('admin-settings-images', async () => {
        await page.locator('input[name="image-hero"]').setInputFiles(png);
        await expect(dialog()).toBeVisible();
        await settle();
        await shot('12-framing-after-upload');
        await closeDialog();
        await page.getByRole('button', { name: 'Adjust framing' }).first().click();
        await expect(dialog()).toBeVisible();
        await settle();
        await shot('12-framing');
        await closeDialog();
    });
    await step('admin-sections-on', async () => {
        await page.goto('/admin/settings');
        for (const label of ['Guitar lessons', 'Production services', 'Beats store', 'Online checkout']) {
            const toggle = page.getByRole('switch', { name: label });
            if (!(await toggle.isChecked())) await toggle.click();
            await expect(toggle).toBeChecked();
        }
        await shot('13-sections-on');
    });
    await step('admin-music-releases', async () => {
        await nav('Music').click();
        for (const tab of ['Releases', 'Videos', 'Texts', 'Social links']) await expect(page.getByRole('button', { name: tab, exact: true })).toBeVisible();
        await page.getByRole('button', { name: 'New release' }).click();
        await expect(page.locator('input[name="title"]')).toBeVisible();
        await settle();
        await shot('14-new-release');
        await closeDialog();
        const row = page.locator('.rows__item', { hasText: 'White Men are the Issue' });
        await row.getByRole('button', { name: 'Edit', exact: true }).click();
        await expect(page.locator('input[name="upc"]')).toHaveValue('701518909440');
        await expect(page.locator('.listen')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Fetch links now' })).toBeVisible();
        await settle();
        await shot('15-edit-release');
        await closeDialog();
    });
    await step('admin-music-other-tabs', async () => {
        await page.getByRole('button', { name: 'Videos' }).click();
        await expect(page.locator('input[name="videoUrl"]')).toBeVisible();
        await shot('16-videos');
        await page.getByRole('button', { name: 'Texts', exact: true }).click();
        await expect(page.getByLabel('Tagline').first()).toBeVisible();
        await shot('17-music-texts');
        await page.getByRole('button', { name: 'Social links' }).click();
        await expect(page.locator('.rows__item').first()).toBeVisible();
        await shot('18-social-links');
    });
    await step('admin-lessons', async () => {
        await nav('Lessons').click();
        await expect(page.locator('.rows__item').first()).toBeVisible();
        await page.getByRole('button', { name: 'New offer' }).first().click();
        await expect(dialog()).toBeVisible();
        await settle();
        await shot('19-new-offer');
        await closeDialog();
        await shot('20-lessons');
    });
    await step('admin-production', async () => {
        await nav('Production').click();
        await page.getByRole('button', { name: 'New service' }).first().click();
        await expect(dialog()).toBeVisible();
        await settle();
        await shot('21-new-service');
        await closeDialog();
        await page.getByRole('button', { name: 'New item' }).first().click();
        await expect(dialog()).toBeVisible();
        await settle();
        await shot('22-new-portfolio-item');
        await closeDialog();
    });
    await step('admin-beats-create', async () => {
        await nav('Beats').click();
        await page.getByRole('button', { name: 'New tier' }).first().click();
        await dialog().locator('input[name="name-en"]').fill('Tour Premium');
        await dialog().locator('input[name="name-fr"]').fill('Tour Premium');
        await dialog().locator('input[name="price"]').fill('59');
        await dialog().getByLabel('MP3').check();
        await settle();
        await shot('23-new-tier');
        await dialog().getByRole('button', { name: 'Save', exact: true }).click();
        await expect(page.locator('.rows__item', { hasText: 'Tour Premium' })).toBeVisible();
        await page.getByRole('button', { name: 'New beat' }).first().click();
        await dialog().locator('input[name="title"]').fill('Tour Riff');
        await dialog().locator('input[name="bpm"]').fill('150');
        await dialog().getByRole('switch', { name: 'Visible on the site' }).click();
        await dialog().getByRole('button', { name: 'Save', exact: true }).click();
        const row = page.locator('.beat-row', { hasText: 'Tour Riff' });
        await expect(row).toBeVisible();
        await row.getByRole('button', { name: 'Show files' }).click();
        await row.locator('input[name="file-preview"]').setInputFiles(mp3);
        await expect(row.getByText('tour.mp3')).toBeVisible();
        await row.locator('input[name="file-mp3"]').setInputFiles(mp3);
        await expect(row.getByText('tour.mp3')).toBeVisible();
        await shot('24-beat-files');
    });
    await step('admin-links', async () => {
        await nav('Links').click();
        await expect(page.locator('.rows__item').first()).toBeVisible();
        await page.getByRole('button', { name: 'New link' }).first().click();
        await expect(dialog()).toBeVisible();
        await settle();
        await shot('25-new-link');
        await closeDialog();
    });
    await step('admin-seo', async () => {
        await nav('SEO').click();
        await expect(page.getByRole('button', { name: 'Edit in Settings' }).or(page.getByRole('link', { name: 'Edit in Settings' })).first()).toBeVisible();
        await shot('26-seo');
    });
    await step('admin-orders-empty', async () => {
        await nav('Orders').click();
        await expect(page.getByRole('link', { name: 'Export revenue book (CSV)' }).or(page.getByRole('button', { name: 'Export revenue book (CSV)' })).first()).toBeVisible();
        await shot('27-orders-empty');
    });
    await step('admin-messages', async () => {
        await nav('Messages').click();
        await expect(page.locator('.message').first()).toBeVisible();
        await page.getByRole('checkbox', { name: 'Show handled messages' }).check();
        await shot('28-messages');
    });
    await step('admin-legal', async () => {
        await nav('Legal texts').click();
        for (const tab of ['Legal notice', 'Privacy', 'Terms: lessons', 'Terms: production', 'Terms: beats', 'Licence']) await expect(page.getByRole('button', { name: tab, exact: true }).or(page.getByRole('tab', { name: tab, exact: true })).first()).toBeVisible();
        await shot('29-legal');
    });
    await step('admin-not-found', async () => {
        await page.goto('/admin/nowhere');
        await expect(page.getByText('Nothing here')).toBeVisible();
        await expect(page.getByRole('link', { name: 'Back to the dashboard' })).toBeVisible();
    });

    const buyer = await visitor();
    await step('public-sections-open', async () => {
        await buyer.goto('/');
        for (const name of ['Lessons', 'Production', 'Beats']) await expect(buyer.locator(`a.nav-section`, { hasText: name })).toBeVisible();
        await buyer.goto('/lessons');
        await expect(buyer.locator('.offer').first()).toBeVisible();
        await shot('30-lessons', buyer);
        await buyer.goto('/production');
        await expect(buyer.locator('.offers-empty, .service').first()).toBeVisible();
        await shot('31-production', buyer);
    });
    await step('public-beats', async () => {
        await buyer.goto('/beats');
        await expect(buyer.locator('.beat-row', { hasText: 'Tour Riff' })).toBeVisible();
        await shot('32-beats', buyer);
        await buyer.locator('.beat-row', { hasText: 'Tour Riff' }).getByRole('button', { name: 'Buy' }).click();
        await expect(buyer.locator('.licence-option').first()).toBeVisible();
        await buyer.waitForTimeout(500);
        await shot('33-licence-picker', buyer);
        await buyer.keyboard.press('Escape');
    });
    await step('public-book-and-withdraw', async () => {
        await clearMails();
        await buyer.goto('/lessons');
        await buyer.locator('.offer').first().getByRole('link', { name: 'Book & pay' }).click();
        await buyer.locator('#checkout-email').fill('buyer@example.com');
        await expect(buyer.getByRole('button', { name: 'Order with obligation to pay' })).toBeDisabled();
        for (const kind of ['terms', 'early-start', 'pro-rata']) await buyer.locator(`#consent-${kind}`).check();
        await buyer.getByRole('button', { name: 'Order with obligation to pay' }).click();
        await expect(buyer).toHaveURL(/\/_fake-checkout\//);
        await shot('34-fake-stripe', buyer);
        await buyer.getByRole('button', { name: 'Pay' }).click();
        await expect(buyer.locator('.checkout-state')).toContainText('Payment confirmed');
        reference = (await buyer.locator('.checkout-reference').textContent()).trim();
        await shot('35-success', buyer);
        await expect.poll(async () => (await mails()).length).toBeGreaterThan(0);
        await buyer.getByRole('link', { name: 'Withdraw from a contract here' }).click();
        await buyer.getByLabel('Order reference').fill(reference);
        await buyer.getByLabel('Email').fill('buyer@example.com');
        await buyer.getByLabel('Name').fill('Test Buyer');
        await buyer.getByRole('button', { name: 'Continue' }).click();
        await expect(buyer.getByRole('button', { name: 'Confirm my withdrawal' })).toBeVisible();
        await shot('36-withdrawal-confirm', buyer);
        await buyer.getByRole('button', { name: 'Confirm my withdrawal' }).click();
        await expect(buyer.getByText('Withdrawal received')).toBeVisible();
        await shot('37-withdrawal-done', buyer);
    });
    await step('public-contact-send', async () => {
        await clearMails();
        await guest.goto('/contact');
        await guest.locator('#contact-name').fill('Alix Dupont');
        await guest.locator('#contact-email').fill('alix@example.com');
        await guest.locator('#contact-body').fill('Hello, do you give lessons on Sundays?');
        await guest.locator('.contact-send').click();
        await expect(guest.locator('.contact-done')).toBeVisible();
        await expect.poll(async () => (await mails()).length).toBe(2);
    });
    await step('admin-order-detail', async () => {
        await page.goto('/admin/orders');
        const row = page.locator('tbody', { hasText: reference });
        await row.getByRole('button', { name: 'Show details' }).click();
        for (const text of ['Consents', 'Invoice', 'Withdrawal', 'Credit notes']) await expect(row).toContainText(text);
        await expect(row.getByRole('link', { name: 'Open invoice' })).toBeVisible();
        await expect(row.getByRole('button', { name: 'Resend acknowledgement' })).toBeVisible();
        await shot('38-order-detail');
        await row.getByRole('button', { name: 'Refund' }).click();
        await expect(dialog()).toBeVisible();
        await settle();
        await shot('39-refund-dialog');
        await closeDialog();
    });
    await step('outside', async () => {
        expect((await guest.request.post('/webhooks/stripe', { data: '{}' })).status()).toBeGreaterThanOrEqual(400);
        expect((await guest.request.get('/download/00000000000000000000000000/licence')).status()).toBeGreaterThanOrEqual(400);
    });
    await step('admin-sign-out', async () => {
        await page.goto('/admin/settings');
        for (const label of ['Guitar lessons', 'Production services', 'Beats store', 'Online checkout']) {
            const toggle = page.getByRole('switch', { name: label });
            if (await toggle.isChecked()) await toggle.click();
        }
        await page.getByRole('button', { name: 'Sign out' }).click();
        await page.waitForURL(/endsession|\/$/);
    });

    if (failed.length) throw new Error(`tour failed: ${failed.join(', ')}`);
};
