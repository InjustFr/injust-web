# Admin Beats

`/admin/beats`: the beat catalogue, its files and the licence tiers.

## Sub-features

- `adb-beats` "Beats" list with "New beat"; chips for each file ("Preview", "MP3", "WAV", "Stems"), "Sold exclusively", "Not on the site".
- `adb-visible` row switch "Visible on the site".
- `adb-files` chevron "Show files" / "Hide files": four slots (Preview, MP3, WAV, Stems) with file name and size, an audio player for the preview, "choose one" / "Replace", "or drop a file here", progress, "Cancel upload", errors with "Dismiss".
- `adb-beat-dialog` beat: Title, Address slug, BPM, Key, Tags, "Visible on the site", Cover, "Adjust framing".
- `adb-tiers` "Licence tiers" list with "New tier" and an "Exclusive" badge.
- `adb-tier-dialog` tier: Name (EN/FR), "Price (EUR)", "Files delivered" (MP3, WAV, Stems), "Exclusive licence", "Stream limit", "Copies limit", "Video limit", "Rights summary".
- `adb-texts` "Page texts": Introduction, FAQ.

## How to get to it (user POV)

- Top tab Beats; "New tier" and "New beat" buttons; "Show files" chevron on a row.
- A beat appears on `/beats` only when visible, with a preview file, and at least one tier exists and Beats store is on.

## Driving it with scripts/verify

Preconditions: baseline (no beat, no tier).

- **Tier.** button `New tier`, dialog `input[name="name-en"]`, `input[name="name-fr"]`, `input[name="price"]`, checkbox `MP3`, switch `Exclusive licence`, `Save`; row `.rows__item`.
- **Beat.** button `New beat`, `input[name="title"]`, `input[name="bpm"]`, switch `Visible on the site`, `Save`; `.beat-row`.
- **Files.** `Show files`, then `input[name="file-preview"]`, `input[name="file-mp3"]` with a file; the file name appears.
- **Stored.** `scripts/verify sql "select title, visible from beat"`, `select * from licence_tier`.

## Gotchas

- The tour creates a tier and a beat, uploads a synthetic MP3 as Preview and MP3 and opens the files panel; WAV and Stems slots, replace, cancel upload, edit, delete, cover and page texts were not driven.
- The synthetic MP3 is 380 frames of silence; enough for the upload check, not for audio quality.
