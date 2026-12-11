# Admin Links and SEO

Links are the "Listen" buttons of the home page's "Listen & follow" block. SEO sets titles and descriptions per page.

## Sub-features

- `lnk-url` "Public address" with "Copy".
- `lnk-list` "Links" list with "New link", rows with click count, star "Highlighted", eye "Visible", pencil, arrows, bin.
- `lnk-dialog` link: Label (EN/FR), URL, Icon, Highlighted, Visible.
- `seo-home` "Home" block with "Edit in Settings".
- `seo-cards` one card per page (Lessons, Production, Contact): title and description per language with a character counter, Google preview, "Share image" upload, Save.

## How to get to it (user POV)

- Top tabs Links and SEO; the star and eye on a row; click counts also come from `/go/<id>`.

## Driving it with scripts/verify

Preconditions: baseline (4 links: Listen on Spotify highlighted, Watch on YouTube, Follow on Instagram, Follow on TikTok).

- **Links.** `.rows__item` count; button `New link`, dialog, Esc.
- **SEO.** `Edit in Settings` link or button; cards for the three pages.
- **Effect.** the home "Listen & follow" block shows the visible links; `/go/<id>` is a counted redirect.
- **Stored.** `scripts/verify sql "select label_en, visible, highlighted from bio_link"`; `select * from page_seo`.

## Gotchas

- The tour opens the link dialog and the SEO page; saving, highlight, visibility, reorder, copy and share image were not driven (`e2e/tests/links.spec.js` covers links).
