# Admin Lessons and Production

The two optional sections' content: offers, services, portfolio and page texts.

## Sub-features

- `adl-offers` Lessons > "Offers" list with "New offer"; rows with title, kind, format.
- `adl-offer-dialog` offer: Title (EN/FR), Short description, Type ("Single lesson" / "Pack"), Number of lessons, Format (at your place, at my place, online), Minutes per lesson, Price (EUR), Save.
- `adl-texts` Lessons > "Page texts": Introduction and FAQ (Markdown, EN and FR).
- `adp-services` Production > "Services" list with "New service"; rows.
- `adp-service-dialog` service: Type, Title, Short description, Pricing (fixed, from, "On quote"), "Price (EUR)" or "From (EUR)", "Delivery (days)", "Included revisions".
- `adp-portfolio` "Portfolio" list with "New item"; dialog: Title, Artist, Roles (checkboxes), Year, "Listen link", Cover, "Adjust framing".
- `adp-texts` Production > "Page texts": Introduction, "How it works", FAQ.

## How to get to it (user POV)

- Top tabs Lessons and Production; "New offer", "New service", "New item" buttons; pencil on a row.
- The public pages show the content only when the section is on (Settings).

## Driving it with scripts/verify

Preconditions: baseline (3 offers, no service, no portfolio item).

- **Lessons.** `.rows__item` offers; button `New offer`, `getByRole('dialog')`; Esc closes.
- **Production.** buttons `New service`, `New item`; in the service dialog `input[name="title-en"]`, `input[name="title-fr"]`, `[role="combobox"][name="pricing"]` then option `On quote`, `input[name="price"]`, `Save`.
- **Effect.** the card on `/production` with `.service` and `.offer-price`.

## Gotchas

- The tour opens the three dialogs and cancels; saving, reorder, delete and the page texts were not driven.
- Both pages open on a list even when the section is off.
