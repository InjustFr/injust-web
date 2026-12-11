export default async ({ expect, page, signIn, visitor, shot, mails, clearMails }) => {
    await clearMails();
    await signIn();
    await page.goto('/admin/settings');
    await page.locator('input[name="contactEmail"]').fill('louis@injust.test');
    await page.locator('input[name="contactEmail"]').locator('xpath=ancestor::form').getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Saved.').first()).toBeVisible();

    const v = await visitor();
    await v.goto('/contact');
    await v.locator('#contact-name').fill('Alix Dupont');
    await v.locator('#contact-email').fill('alix@example.com');
    await v.locator('#contact-body').fill('Hello, do you give lessons on Sundays?');
    await shot('01-form', v);
    await v.locator('.contact-send').click();
    await expect(v.locator('.contact-done')).toBeVisible();
    await shot('02-sent', v);
    await expect.poll(async () => (await mails()).length).toBe(2);
    for (const mail of await mails()) console.log(`${mail.To[0].Address} reply-to ${mail.ReplyTo.map((a) => a.Address)}: ${mail.Subject}`);
    await page.goto('/admin/messages');
    await expect(page.locator('.message', { hasText: 'Alix Dupont' })).toContainText('Sundays');
    await shot('03-admin-messages');
};
