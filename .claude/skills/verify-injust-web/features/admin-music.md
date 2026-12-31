# Admin Music: releases, videos, texts, social links

`/admin/music`, four tabs. What appears on the home page and the listen pages.

## Sub-features

- `mus-tabs` tabs Releases, Videos, Texts, Social links.
- `mus-releases` "Releases" list with "New release"; rows with cover, title, type and date, an "upcoming" tag, star "Feature on the home" (only one stays featured), pencil, arrows, bin.
- `mus-release-dialog` "New release" / "Edit release": Title, Slug, Type (single, EP, album), Release date, Description (EN/FR), Tracks (paste a list, "Fill the tracks", "Add a track"), "UPC / barcode", Platform links ("Add a link"), cover, Spotify URL.
- `mus-listen` block "Listen page" in the release dialog: public address with copy button, a row per platform with a source badge ("Auto", "Manual", "Found by search"), click count, eye buttons "Hide this link" / "Show again", "Fetch links now".
- `mus-videos` "Videos" list; add form "YouTube link or id", "Title", "Add"; rows with thumbnail.
- `mus-texts` "Texts": Tagline, Manifesto, Bio in EN and FR, "Lyric hooks", "Save".
- `mus-portrait` "Portrait" upload, "Adjust framing", "Remove".
- `mus-socials` "Social links" list with add form ("Network", "URL", "Label", "Add").

- `mus-unsaved` another tab asks first while the texts or an add form hold unsaved text (`adm-unsaved` in `admin-frame.md`).

## How to get to it (user POV)

- Top tab Music; the star and pencil on a row; the public address copy button; the dashboard checklist links.
- "Fetch links now" asks the platform lookups (fake clients in this stack).

## Driving it with scripts/verify

Preconditions: baseline (4 releases, 5 social links, no video).

- **Tabs.** buttons `Releases`, `Videos`, `Texts`, `Social links`.
- **New release.** button `New release`; dialog inputs `input[name="title"]`, `input[name="releaseDate"]`, `textarea[name="description-en"]`, `textarea[name="description-fr"]`, `input[name="spotifyUrl"]`; `Save`; toast `Saved.`; row `.rows__item` with the title; the card appears on `/`.
- **Edit.** row `.rows__item` > button `Edit`; `input[name="upc"]`; `.listen` block; button `Fetch links now`; badges `.listen__badge`, `.listen__row`.
- **Videos.** `input[name="videoUrl"]`, `input[name="videoTitle"]`, button `Add`.
- **Stored.** `scripts/verify sql "select title, slug, featured from music_release"`.

## Gotchas

- The tour opens the new-release dialog and the edit dialog with the listen block and visits the Videos, Texts and Social links tabs; saving, starring, reorder, video add, portrait and framing were not driven (`e2e/tests/music.spec.js` and `listen.spec.js`).
- Admin edits are live at once (no publish step).
