# Injust verification map

Every user-facing feature of the public site and the admin, one file per screen or area. Search this index with the word you have for a part of the UI, then open the file; each file has `Sub-features`, `How to get to it (user POV)`, `Driving it with scripts/verify` and `Gotchas`.

## Baseline preconditions

- `scripts/verify up` finished and `scripts/verify doctor` says `doctor: ok`. `up` and `scripts/verify reset` reseed with the e2e fixtures and the default legal texts and empty Mailpit: four releases (`We are fucked` featured, `This is discrimination`, `Don't tell me who to be`, `White Men are the Issue`), 3 lesson offers (Single lesson at my place, Single online lesson, Pack of 5 lessons at your home), 4 links, 5 social links, 6 legal documents, 2 unhandled contact messages, no video, no beat, no tier, no production service, no order; every optional section and online checkout off; legal identity empty.
- Admin sign-in: `await signIn()` (the mock accepts any account; the helper uses `editor`, group `injust`). Public side: `const v = await visitor()`, a context with no session.
- While a section is off, `/lessons`, `/production`, `/beats` answer 404 to visitors.
- This site has few `data-test` ids: handles are roles, labels, form `name` attributes, ids (`#contact-name`, `#checkout-email`, `#consent-terms`) and the classes the e2e specs use (`.offer`, `.service`, `.beat-row`, `.licence-option`, `.rows__item`, `.message`, `.checkout-state`).
- Mail: `mails()` / `clearMails()`, or http://localhost:21043 from the Mac.
- Restore what a run changed (sections and checkout off, identity) with `scripts/verify reset`.

## Proof standard

Per feature: a screenshot after each user action (`shot('name')`, or `shot('name', v)`), the stored row (`scripts/verify sql "..."`), the mails seen in Mailpit. Say which entry point you used. Setup that is not under proof may use the admin API; the path itself goes through the pages.

## Tour

`scripts/verify reset` then `scripts/verify run .claude/skills/verify-injust-web/examples/tour.mjs` visits every public page and every admin tab through its real entry point, opens the dialogs it can reach, asserts the named handles, switches the sections and checkout on through the admin switches, creates a tier and a beat, books a lesson through the fake Stripe, withdraws from it, sends a contact message, and switches everything off again. It prints `ok` or `FAIL` per step (30 steps) and fails at the end if any failed; a server 500, page error or CSP violation fails the run. Screenshots go to `.claude/verify-evidence/<run>/`. It must start from a reseeded database.

## Files

- [public-frame.md](./public-frame.md): skip link, "Hidden from visitors" banner, logo, nav (Lessons, Production, Beats, Contact), FR/EN switch, header over the hero, footer (legal links, contact email, Withdraw from a contract here), FAQ accordion, SEO head, "Nothing here" 404.
- [music-home.md](./music-home.md): home page: hero photo, tagline, socials, featured release, countdown, Pre-save, Listen, Watch the video, Releases grid and cards, Tracklist, Spotify player, Videos, Manifesto, Bio, Listen & follow.
- [listen-page.md](./listen-page.md): `/listen/<slug>` smart-link page, platform list, counted redirects, `/latest-music`, `/go/<id>`.
- [lessons-and-production.md](./lessons-and-production.md): Lessons offers and Production services, Book & pay, Contact me, Request a quote, How it works, Work portfolio, FAQ.
- [buy-a-beat.md](./buy-a-beat.md): Beats page: filters, sort, table, play, Buy, Choose a licence picker, Licences table, checkout, downloads, exclusive sale.
- [contact.md](./contact.md): Contact form, offer prefill, honeypot, Message sent, notice and acknowledgement mails.
- [book-a-lesson.md](./book-a-lesson.md): Checkout page, consents, Order with obligation to pay, fake Stripe Pay and Cancel, Thank you page, Payment cancelled, confirmation mail.
- [withdrawal.md](./withdrawal.md): Withdrawal page, the three steps, acknowledgement mail.
- [legal-and-errors.md](./legal-and-errors.md): legal pages (Legal notice, Privacy, Terms of sale, Licence), signed downloads, "This download link has expired".
- [admin-frame.md](./admin-frame.md): sign-in and the sign-in error page, tabs, Messages count, Public site, Sign out, toasts, list pattern, "Nothing here", Dashboard (Open messages, Sections, Launch checklist).
- [admin-music.md](./admin-music.md): Music: Releases list and dialog, Feature on the home, Listen page block and Fetch links now, Videos, Texts (Tagline, Manifesto, Bio), Portrait, Social links.
- [admin-lessons-production.md](./admin-lessons-production.md): Lessons offers and Page texts; Production Services, Portfolio and Page texts.
- [admin-beats.md](./admin-beats.md): Beats list and files (Preview, MP3, WAV, Stems), Visible on the site, Licence tiers, Page texts.
- [admin-links-seo.md](./admin-links-seo.md): Links (Highlighted, Visible, public address) and SEO cards.
- [admin-orders.md](./admin-orders.md): Orders: revenue book, Year and Status filters, totals and EU thresholds, order detail, invoice, Licence PDF, credit notes, Resend, Refund.
- [admin-messages.md](./admin-messages.md): Messages: Show handled messages, Mark as handled, Reopen, delete.
- [settings.md](./settings.md): Settings: Sections switches, Online checkout, Legal identity, General (contact email, VAT mentions, SEO, indexing), Images (Logo, Hero), Adjust framing.
- [admin-legal.md](./admin-legal.md): Legal texts tabs and versions.
- [emails-and-pdfs.md](./emails-and-pdfs.md): contact notice and acknowledgement, order confirmation, exclusive conflict, withdrawal mails, credit note mail, invoice, terms, licence and credit note PDFs.
- [outside-the-window.md](./outside-the-window.md): robots, sitemap, media, Stripe webhook, fake checkout, console commands, limits.

## Not covered

The French admin, real Stripe, Spotify, Tidal and YouTube, mobile layouts, drag-and-drop uploads and the PDF contents.
