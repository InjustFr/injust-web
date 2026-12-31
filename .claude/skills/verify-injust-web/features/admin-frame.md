# Admin frame: sign-in, tabs, dashboard

The shell around every admin page (`/admin/...`, English and French) and its home, the Dashboard.

## Sub-features

- `adm-signin` sign-in through the Injust account (the OIDC mock here); only accounts in the `injust` group get in.
- `adm-signin-error` page "Sign in": error line (failed, expired, denied), "The Injust admin uses your Injust account.", "Sign in with your Injust account", "Back to the site".
- `adm-brand` "Injust" brand (opens the public site).
- `adm-tabs` tabs in order: Dashboard, Music, Lessons, Production, Beats, Links, SEO, Orders, Messages, Settings, Legal texts.
- `adm-badge` red count on Messages (unhandled messages).
- `adm-user` "Public site" link and "Sign out".
- `adm-unsaved` leaving unsaved text (page texts, Music texts, SEO cards, general settings, legal identity, legal text, a typed but not added video or social link) asks "Unsaved changes": "Keep editing" (focused, also Escape) or "Discard changes". Asked by the section tabs, links, Back and Forward; reload, close, "Edit home" and Sign out show the browser warning instead.
- `adm-toast` toasts: green saved, red errors.
- `adm-list` every list follows one pattern: a "New ..." button, rows with thumbnail or label, icon buttons (star, Move up, Move down, pencil, red bin with Cancel / Delete confirm); on a phone the buttons go under the name.
- `adm-focus` the keyboard focus is never lost: after a deletion it goes to the same button of the next row, after a dialog to the button that opened it; the up arrow of the first row and the down arrow of the last one stay reachable and do nothing. Tab and Shift+Tab move on from every button.
- `adm-notfound` "Nothing here" and "Back to the dashboard".
- `adm-load-error` when the first load of a page fails: "This page could not be loaded." and "Try again" instead of the page.
- `dash-messages` "Open messages": up to three, "All messages", "No message waiting."
- `dash-sections` "Sections": Music, Guitar lessons, Production services, Beats store, Online checkout, each "On" or "Off" with a count.
- `dash-checklist` "Launch checklist" "N of M done": hero photo, featured release, covers, bio, social links, contact email, legal identity, search indexing; each item links to where to fix it.

## How to get to it (user POV)

- `/admin/` (Dashboard); `/login` starts the sign-in; the Sign out button posts to `/logout`.
- Direct addresses: `/admin/music`, `/lessons`, `/production`, `/beats`, `/links`, `/seo`, `/orders`, `/messages`, `/settings`, `/legal`. Anything else is the not-found page.

## Driving it with scripts/verify

Preconditions: baseline. `await signIn()` fills the mock form with the editor account and ends on `/admin/`.

- **Tabs.** role links named like the tabs (Messages carries its count: match `^Messages( \d+)?$`); link `Public site`; button `Sign out`.
- **Dashboard.** text `Launch checklist`, `Open messages`, `Sections`.
- **Not found.** `/admin/nowhere`: text `Nothing here`, link `Back to the dashboard`.
- **Load error.** `page.route('**/api/admin/**', ...)` answering 500 or aborting, then open a page: role alert in `main`, button `Try again`; `page.unroute` and click it (`e2e/tests/load-error.spec.js`).
- **Focus.** `press('Enter')` on the bin of a row, confirm with Enter: the bin of the next row has the focus (`e2e/tests/focus.spec.js`).
- **Tab.** `page.keyboard.press` of `Tab` and `Shift+Tab` goes through every button of every row of `/admin/links` and leaves the list (`e2e/tests/focus.spec.js`).
- **Unsaved text.** type in `textarea[name="intro-fr"]` on `/admin/lessons`, click another tab: role alertdialog `Unsaved changes` (`e2e/tests/unsaved.spec.js`).
- **Turned away.** an account outside the group sees the sign-in error page (`e2e/tests/auth.spec.js`).
- **Sign out.** click `Sign out`, URL matches `endsession` or `/`; do it last.

## Gotchas

- The tour drives the tabs, the dashboard blocks, the not-found page and sign out; `adm-signin-error`, the badge colour and delete confirmations were not driven.
- Toast text `Saved.` is the usual proof of a save.
