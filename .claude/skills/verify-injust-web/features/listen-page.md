# Listen page and counted links

`/listen/<slug>` (and `/fr/listen/<slug>`): a smart-link page for one release, with every platform link counted before redirecting.

## Sub-features

- `listen-head` cover, "Band · Type · Year", title.
- `listen-countdown` countdown and "Pre-save" button for an upcoming release.
- `listen-list` "Listen on" list; each row says "Play" or "Watch".
- `listen-soon` "Coming soon to every platform" when there are no links yet.
- `listen-socials` social icons; `listen-more` "More from Injust" link.
- `listen-click` `/listen/<slug>/<platform>`: counts a click then 302 to the platform.
- `listen-latest` `/latest-music`: 302 to the newest release's smart link or listen page.
- `listen-go` `/go/<id>`: counts a click on an admin Links entry then redirects.

## How to get to it (user POV)

- Home release card "All platforms" or the featured card "Listen"/"Pre-save"; the public address in Music > Edit release > Listen page; a link in bio.
- Slugs: `white-men-are-the-issue`, `don-t-tell-me-who-to-be`, `this-is-discrimination`, `we-are-fucked`. The page exists for a release that has platform links or a UPC.

## Driving it with scripts/verify

Preconditions: baseline.

- **Page.** heading with the title; `.listen-platforms` list; link `Deezer` href `/listen/<slug>/deezer`.
- **Redirect.** `request.get('/listen/white-men-are-the-issue/deezer', { maxRedirects: 0 })` is 302 with `location`; `/latest-music` is 302.
- **Count.** `scripts/verify sql "select * from release_link_click"` gains a row.

## Gotchas

- Proven in the tour: page, both 302s. `listen-go`, `listen-soon`, `listen-countdown` and the DB count were not driven.
- A link hidden in admin (eye button) disappears from the page; see admin Music.
