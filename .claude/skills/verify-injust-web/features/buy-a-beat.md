# Beats store

`/beats`: a filterable, sortable table of beats with preview players, a licence picker and a licence comparison. Buying goes through checkout and ends with signed downloads and a licence.

## Sub-features

- `beat-hero` title "Beats", kicker "Beats & instrumentals", intro (Beats > Page texts).
- `beat-filters` tag chips ("Tags"), "Key" select ("Any key"), "Tempo (BPM)" min and max, "Reset"; the result count ("No beat matches", "1 beat", "N beats"). Without JavaScript a "Filter" button.
- `beat-table` columns play, cover, Title, BPM, Key, Tags, Price; sort buttons on Title and BPM.
- `beat-row` a row; "Price on request" when no price.
- `beat-play` play button with progress bar and time; one beat plays at a time.
- `beat-buy` "Buy" (checkout on) opens the licence picker; "Contact me" when checkout is off.
- `beat-picker` dialog "Choose a licence": a card per tier with files, streams, copies, videos, price, "Buy" or "File not available", link "Compare the licences".
- `beat-tiers` "Licences" comparison table.
- `beat-empty` "No beats online yet..."; `beat-faq`.
- `beat-checkout` `/checkout/beat/<id>?tier=...`: Email and consents `#consent-terms`, `#consent-digital-waiver`, `#consent-licence`.
- `beat-download` thank-you page `.checkout-downloads a`: attachment; a tampered `_hash` or the wrong file answers 403; "Licence (PDF)".
- `beat-exclusive` an exclusive tier removes the beat from the store; a late second payment is flagged (admin alert and mail).

## How to get to it (user POV)

- Header Beats (Beats store switched on); `/beats`, `/fr/beats`; "Buy" on a row.
- Needs a beat marked visible with its preview and files, and at least one licence tier (admin Beats). Fixtures have none: the tour creates a tier and a beat through the admin.

## Driving it with scripts/verify

Preconditions: Beats store and Online checkout on, legal identity complete, one tier and one visible beat with preview and MP3.

- **Table.** `.beat-row` with text `Tour Riff`; `beat-count`, `beat-sort`, `beat-reset` in the island.
- **Picker.** click `Buy` in the row: `.licence-option` per tier; Esc closes.
- **Pay.** link `Buy` in a `.licence-option`, `#checkout-email`, the three consents, `Order with obligation to pay`, `Pay`; `.checkout-state` `Payment confirmed`.
- **Download.** `.checkout-downloads a` href, 200 with `content-disposition` attachment; tampered hash 403.
- **Stored.** `scripts/verify sql "select reference, status, licence, product_label from sales_order"`.
- **Shortest proof.** `scripts/verify spec beats-checkout.spec.js`.

## Gotchas

- The tour creates the tier and beat, uploads files, opens the table and the picker; filters, sorting, play, payment of a beat, downloads and the exclusive sale were not driven in it (the spec covers them).
- The spec's MP3 is a synthetic 380-frame buffer.
- Mails for a beat carry invoice, terms and licence PDFs.
