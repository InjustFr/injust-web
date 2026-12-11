import { test } from './support/test.js';
import { signIn } from './support/session.js';
import { expectCleanLayout } from './support/layout.js';

const PAGES = ['/', '/beats', '/lessons', '/production', '/contact', '/withdrawal', '/admin/', '/admin/music', '/admin/lessons', '/admin/production', '/admin/beats', '/admin/links', '/admin/seo', '/admin/messages', '/admin/orders', '/admin/settings', '/admin/legal'];

for (const path of PAGES) {
    test(`nothing is cut off on ${path}`, async ({ page }) => {
        if (path.startsWith('/admin')) await signIn(page);
        await expectCleanLayout(page, path);
    });
}
