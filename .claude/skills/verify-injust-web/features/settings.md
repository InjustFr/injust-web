# Admin Settings: sections, legal identity, general, images

`/admin/settings`: what the public site shows and the facts the law requires.

## Sub-features

- `set-sections` "Sections": Music (always on), "Guitar lessons", "Production services", "Beats store", "Online checkout" (disabled until the legal identity is complete). Public pages and nav links follow at once.
- `set-identity` "Legal identity": name, business form, SIREN, address, email, phone, publication director, consumer mediator and website, host and its address and phone, VAT number (optional); every field but VAT is required for checkout.
- `set-general` "General": Contact email, Booking URL (https only), VAT mentions (consumers, EU businesses, non-EU businesses), SEO title and description in FR and EN, Google Search Console token, "Search engine indexing" (off by default).
- `set-images` "Images": Logo and Hero image with Upload and Remove; Hero image has "Adjust framing".
- `set-framing` dialog "Adjust framing": focus picker and previews Phone, Desktop, Square, "Portrait 4:5".

## How to get to it (user POV)

- Top tab Settings; the dashboard checklist items link here; the SEO page "Edit in Settings".

## Driving it with scripts/verify

Preconditions: baseline (all sections off, identity empty except VAT mentions and business form EI).

- **Switch.** `getByRole('switch', { name: 'Guitar lessons' })` click until `toBeChecked()`; `/lessons` becomes 200 and the nav link `a.nav-section[href="/lessons"]` appears; click again: 404.
- **Identity.** fill `input[name="name"]`, `siren`, `address`, `email`, `phone`, `publicationDirector`, `mediatorName`, `mediatorUrl`, `hostName`, `hostAddress`, `hostPhone`, then the form's `Save`; toast `Saved.`; `/legal/mentions` shows the values. After this `Online checkout` can be switched on.
- **General.** `input[name="contactEmail"]`, `Save`; the footer shows the address.
- **Images.** `input[name="image-hero"]` with an image (the framing dialog opens by itself); button `Adjust framing` reopens it (tour `12-framing`).
- **Stored.** `scripts/verify sql "select * from settings"`.

## Gotchas

- Wait for the page to finish loading before filling the identity: an early fill is overwritten by the server data (the tour waits for `networkidle` and checks each value).
- The tour fills identity and contact email, uploads a hero image, opens framing and switches all four on and off; the logo upload, general SEO fields, Booking URL and indexing were not driven.
- Uploading a hero image opens the framing dialog by itself; close it before clicking anything else.
- Always switch sections off again or run `scripts/verify reset`.
