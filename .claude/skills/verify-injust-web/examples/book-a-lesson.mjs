export default async ({ expect, page, signIn, visitor, shot, mails, clearMails }) => {
    const identity = {
        name: 'Demo Artist', businessForm: 'EI', siren: '123456782', address: "1 rue de l'Exemple, 75000 Paris",
        email: 'demo@example.com', phone: '+33 1 23 45 67 89', publicationDirector: 'Demo Artist',
        mediatorName: 'Demo Mediator', mediatorUrl: 'https://mediator.example.com',
        hostName: 'Demo Host', hostAddress: "2 avenue de l'Hébergeur, 75000 Paris", hostPhone: '+33 1 98 76 54 32',
    };
    const configure = async (on) => {
        await page.request.put('/api/admin/settings/legal-identity', { data: identity });
        await page.request.put('/api/admin/settings/sections', { data: { lessons: on, production: false, beats: false } });
        expect((await page.request.put('/api/admin/settings/checkout', { data: { enabled: on } })).ok()).toBe(true);
    };

    await clearMails();
    await signIn();
    await configure(true);

    const buyer = await visitor();
    await buyer.goto('/lessons');
    await shot('01-lessons', buyer);
    await buyer.locator('.offer').first().getByRole('link', { name: 'Book & pay' }).click();
    await expect(buyer).toHaveURL(/\/checkout\/lesson\//);
    await buyer.locator('#checkout-email').fill('buyer@example.com');
    for (const kind of ['terms', 'early-start', 'pro-rata']) await buyer.locator(`#consent-${kind}`).check();
    await shot('02-checkout', buyer);
    await buyer.getByRole('button', { name: 'Order with obligation to pay' }).click();
    await expect(buyer).toHaveURL(/\/_fake-checkout\//);
    await shot('03-fake-stripe', buyer);
    await buyer.getByRole('button', { name: 'Pay' }).click();
    await expect(buyer).toHaveURL(/\/checkout\/success\?order=/);
    await expect(buyer.locator('.checkout-state')).toContainText('Payment confirmed');
    const reference = (await buyer.locator('.checkout-reference').textContent()).trim();
    console.log(`order ${reference}`);
    await shot('04-success', buyer);

    await expect.poll(async () => (await mails()).length).toBeGreaterThan(0);
    for (const mail of await mails()) console.log(`${mail.To[0].Address}: ${mail.Subject} (attachments: ${mail.Attachments})`);

    await page.goto('/admin/orders');
    const row = page.locator('tbody', { hasText: reference });
    await expect(row).toContainText('Paid');
    await row.getByRole('button', { name: 'Show details' }).click();
    await expect(row).toContainText(/Invoice \d{4}-\d{4}/);
    await shot('05-admin-order');

    await configure(false);
};
