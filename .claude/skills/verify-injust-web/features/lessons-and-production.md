# Lessons and Production pages

Two optional sections: guitar lessons (`/lessons`) and music production services (`/production`). Each is a 404 until switched on in admin Settings.

## Sub-features

- `les-hero` title "Lessons", kicker "Guitar lessons", intro (Lessons > Page texts).
- `les-offers` offers grouped "At your place", "At my place", "Online"; a card: kind ("Single lesson" / "Pack of N"), title, description, "N x M min", price, "per lesson" price.
- `les-cta` "Book & pay" while Online checkout is on, else "Contact me" (contact form with the offer prefilled).
- `les-empty` "No offers online yet..." and "Write to me".
- `prod-hero` title, kicker "Music production", intro.
- `prod-services` service cards: kind, title, description, delivery days, revisions, price shown as fixed amount, "from ..." or "On quote".
- `prod-cta` "Book & pay" (fixed price with checkout on), "Contact me" (fixed price, checkout off), "Request a quote" (quote).
- `prod-empty` "No services online yet...".
- `prod-process` "How it works" text; `prod-work` "Work" list: cover, title, artist, year, roles, "Listen" link; `prod-faq`.

## How to get to it (user POV)

- Header links Lessons and Production, only after Settings > Sections switches them on; `/lessons`, `/production`, `/fr/...`.
- "Book & pay" needs Online checkout on and a complete legal identity.

## Driving it with scripts/verify

Preconditions: turn the sections on in Settings (the tour does it through the switches). Fixtures: 3 lesson offers, no production service or portfolio.

- **Lessons.** `.offer` cards; links `Book & pay` / `Contact me`; `.offer-title`.
- **Production.** `.service`, `.offer-price`, `.offers-empty`; link `Request a quote` goes to `/contact?topic=production&offer=...` with `.contact-offer-name` showing the service.
- **Switched off.** 404 again after switching off.

## Gotchas

- The tour drives `/lessons` (offers) and `/production` (empty state); `prod-services`, `prod-work`, `prod-process`, `les-empty` and the quote flow were not driven (see `e2e/tests/production.spec.js`).
- "Book & pay" is covered in book-a-lesson.
