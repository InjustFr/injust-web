# Public frame: header, nav, language, footer, errors

What surrounds every public page (`/...` English, `/fr/...` French; no automatic redirect between them).

## Sub-features

- `frame-skip` "Skip to content" link.
- `frame-hidden-banner` banner "Hidden from visitors" for a signed-in admin looking at a section that is switched off.
- `frame-logo` uploaded logo at the top left, else the drawn wordmark; links home.
- `frame-nav` links Lessons, Production, Beats (each only while its section is on) and Contact.
- `frame-lang` "FR" / "EN" switch.
- `frame-header` header lies over the hero photo on the home page and turns solid after scrolling.
- `frame-footer` legal links (Legal notice, Privacy policy, terms of sale per section), "Contact" with the contact email, "Withdraw from a contract here".
- `frame-faq` FAQ accordion on Lessons, Production and Beats when the admin wrote questions.
- `frame-seo` title, description, canonical, share image and JSON-LD in the page head (not visible).
- `frame-404` "Nothing here" with "Back to the home page" for unknown addresses and switched-off sections; other errors "Something went wrong".

## How to get to it (user POV)

- Every public page. Lessons, Production and Beats exist only after Admin Settings > Sections switches them on; until then they answer 404 to visitors.
- The hidden banner shows only to a signed-in admin visiting an off section.
- The footer contact email shows only when Settings > Contact email is set; legal links only for documents that exist.

## Driving it with scripts/verify

Preconditions: baseline (all sections off).

- **Frame.** `html[lang]` is `en` or `fr`; role link `Skip to content` attached; `a.nav-section` count 0 until sections are on, then links named Lessons, Production, Beats; footer text contains `Contact`; role link `Withdraw from a contract here`.
- **Language.** `/fr`: `html[lang="fr"]`.
- **404.** `/lessons` is 404 with text `Nothing here` and link `Back to the home page`; `/nowhere` is 404.

## Gotchas

- `frame-hidden-banner`, `frame-header` scroll behaviour, `frame-faq` and the generic error page were not driven.
- Text on public pages comes from translation files, not from the admin, except what the admin writes (tagline, intros, FAQ, legal).
