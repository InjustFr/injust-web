# Admin Legal texts

`/admin/legal`: six versioned documents, French and English Markdown.

## Sub-features

- `leg-tabs` tabs "Legal notice", "Privacy", "Terms: lessons", "Terms: production", "Terms: beats", "Licence".
- `leg-version` each shows its version and "View public page".
- `leg-form` a French and an English Markdown box and "Save"; every save creates a new version (the terms accepted by past buyers stay attached to their orders).

- `leg-unsaved` another document asks first while the text is unsaved (`adm-unsaved` in `admin-frame.md`).

## How to get to it (user POV)

- Top tab Legal texts; defaults are installed from the repository by `app:legal:install-defaults` (run by `up` and `reset`).

## Driving it with scripts/verify

Preconditions: baseline (six documents at version 1).

- **Tabs.** buttons named like the tabs.
- **Public.** `/legal/<kind>` shows `.legal-body`.
- **Stored.** `scripts/verify sql "select kind, version from legal_document order by kind"`.

## Gotchas

- The tour clicks nothing here except checking the six tab names; saving and versioning were not driven.
- Terms changed after the checkout page opened make the order refuse with "terms changed".
