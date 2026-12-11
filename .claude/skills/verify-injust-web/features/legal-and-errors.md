# Legal pages and download pages

The public legal texts and the pages around file downloads.

## Sub-features

- `legal-page` `/legal/<kind>`: title and body; kinds `mentions` (Legal notice), `privacy`, `cgv-lessons`, `cgv-production`, `cgv-beats`, `licence`; placeholders such as `{name}` are replaced by the legal identity.
- `legal-footer` footer links only for documents that apply to switched-on sections.
- `dl-file` `/download/<order>/<file>` signed download link (beats).
- `dl-expired` "This download link has expired".
- `dl-licence` `/download/<order>/licence` licence PDF.

## How to get to it (user POV)

- Footer legal links; checkout consent links; the confirmation mail; the thank-you page "Your downloads".
- `/fr/legal/<kind>` in French.

## Driving it with scripts/verify

Preconditions: baseline (default legal texts are installed by `up` and `reset`).

- **Page.** `/legal/mentions`: `.legal-body` visible and without `{name}` once the identity is filled; `/legal/privacy` likewise.
- **Downloads.** a bad order id answers 4xx (proven in the tour); a real link is exercised by `scripts/verify spec beats-checkout.spec.js`.

## Gotchas

- Cgv and licence pages were not opened one by one; the tour opens mentions and privacy.
- `dl-expired` page text was not driven.
