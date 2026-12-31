# Injust website — project guide for Claude

Website of Louis's music project **Injust** (protest punk / hard rock, English lyrics): the music home, then guitar lessons, production services and a beats store, each switchable in the admin. Public site in **English and French** (EN at `/…`, FR at `/fr/…`, no automatic redirect); admin UI in **English and French**. URLs, code, commits: **English**.

Architecture and conventions mirror `~/Sites/mossyleaf-studio/website` (read its `CLAUDE.md` when in doubt).

## Code style

- **Never write comments**: no docblocks, no inline `//`/`#`, no `<!-- -->`, no `{# #}`. Only type-only PHPDoc the type system needs is allowed.
- **SOLID in every layer**: one use case per handler, one route per controller, one exception per file.
- **No setters**: entities change through intention-revealing methods; DTOs and value objects are `readonly`.
- Handlers are `final readonly` and end with `Transaction::commit()` (except a use case called inside another context's transaction, such as `Beats\Application\SellBeat`, which does not commit).
- **Tests first**: write the failing test (PHPUnit or Vitest), see it red, then make it green.

## Stack

- Symfony, PHP (FrankenPHP worker, GD for images, pcov in dev, off unless `make crap` turns it on), Doctrine ORM, PostgreSQL, ULIDs, Symfony Mailer (Mailpit in dev, `null://` in tests).
- Vue 3 in TypeScript + Vite through `pentatrion/vite-bundle`, three entries: `site` (public pages, server-rendered Twig plus Vue islands), `admin` (SPA with vue-router under `/admin`), `auth` (sign-in error page).
- Tests: PHPUnit (unit + functional, DAMA rollback), Vitest (`assets/**/*.test.ts`, `bin/**/*.test.mjs`, config in `vite.config.js`), Playwright.

## Running things (always in Docker)

```bash
make up              # php + database + node (Vite, 127.0.0.1:5178 only) + mock mossyleaf accounts (:8099) + Mailpit (:8028) → http://localhost:8098 (admin on /admin), Postgres on :5438
make install         # composer install + npm install
make db              # create + migrate dev DB
make fixtures        # reset the dev database with demo data
make migration       # generate a migration from mapping changes
make test            # PHPUnit; TEST_TOKEN=n uses its own database app_testn, cache var/cache/testn and share dir var/share/testn (parallel agents never share one)
make test-js / lint-js / phpstan / deptrac / depcruise / cs / cs-fix / audit   # keep all at 0
make check           # while you code: style, types and related tests of what the branch changed; needs the stack of its checkout
make gate            # before the pull request: what the branch changed, on a copy of the checkout and a stack of its own that it removes; fixes the style
make e2e             # Playwright against php-e2e (APP_ENV=test)
make qa              # on demand: every check and every browser spec; needs the stack
make ci              # full suite from a fresh checkout
make deploy          # run the image CI published to Docker Hub for the release tag on HEAD on DEPLOY_HOST (.deploy.env; TAG=<tag> overrides)
```

`check` and `gate` compare the branch with `origin/main`, uncommitted and new files included; `BASE=<commit>` changes the base. On the pull request, CI picks its jobs from the changed files (`bin/ci_plan.py`) and runs every lint, test and browser job when a file is unknown to it.

Committing runs nothing. `make check`, `make gate` and `make qa` run on demand, `make gate` before the pull request. On every pull request CI runs the house rules and the lint, test, browser and mutation jobs that the changed files call for, and its `gate` job is required to merge.

`make gate` installs from the lock files what is missing or stale, fixes the style of the changed files on disk (commit those fixes too: nothing refuses an unformatted commit), and runs on a copy of the checkout: the house rules; Deptrac and PHPStan for a PHP change; PHPUnit on the tests of the changed contexts and classes, with CRAP and mutants for a change of `src/`; Vitest on the related tests; `depcruise`, `crap-js` and `mutation-js` for a front-end change; the audits for a lock file; the changed browser specs, those that import a changed support file, and the layout and focus specs for a page or a style. CI runs the rest. A new file of `src/` needs a `git add` before the mutants run. A context of `src/` whose tests are under another name is listed in `gate.testedBy` of `rules.json`.

In a git worktree beside the dev stack, start a stack for `make check` that takes none of its ports: `HTTP_PORT=0 DATABASE_PORT=0 OIDC_PORT=0 MAILPIT_PORT=0 make ci-build ci-warmup`.

## Backend (Onion) — `src/`

Context-first: `src/<Context>/{Domain,Application,Infrastructure,Presentation}/`. The contexts:

- Beats, Contact, Identity, Lessons, Links, Music, Production, Sales, Seo and Settings;
- `Site` (Presentation only: the frame of the public pages);
- `Shared` (the kernel and the technical code no context owns).

| Layer | Holds | May use |
| --- | --- | --- |
| Domain | Entities, value objects, enums, domain exceptions, repository interfaces | Its own Domain and `Shared/Domain` |
| Application | Use cases, queries, views and ports | Its own Domain and Application, `Shared` Domain and Application, and the links below |
| Infrastructure | Adapters of the ports: Doctrine, mail, storage, HTTP clients, security | Its own layer, Domain and Application of any context |
| Presentation | Controllers, payloads, console commands, Twig extensions | Its own layer, Domain and Application of any context |

Between two contexts, Domain and Application have these links only (`deptrac.yaml`, no `skip_violations`):

- no Domain uses another context;
- `Sales.Application` uses the Application of Beats, Lessons, Production and Settings, and the enums `LegalKind` and `Section` of `Settings.Domain` (the layer `Settings.Enums`);
- `Contact.Application` uses the Application of Beats, Lessons, Production and Settings.

A link is removed when the code stops needing it, never added.

A new file goes in `src/<Context>/<Layer>/` of the context that owns the behaviour, and its test in `tests/{Unit,Functional}/<Context>/<Layer>/`. Code that no context owns goes in `Shared`, the frame of the public pages in `Site/Presentation`. `make rules` (`layout`, `bin/rules_local.py`) refuses a PHP file elsewhere, `src/Kernel.php` excepted.

`make rules` also limits sizes: 300 lines for PHP, 120 for a `*Handler.php` of Application, 250 for `.vue`, 150 for `.js` and `.ts`, 7 parameters, 5 public methods for a class or interface of Application. What was already over is listed in `rules.json` (`fileLimits`, `paramLimits`, `publicMethodLimits`): an entry only goes down, none is added, and it follows its file in the pull request that moves it.

- `Shared/Domain`: `DomainException` (message key + parameters, translated from `translations/exceptions+intl-icu.*.yaml`), `NotFound`, `UnsupportedImage`, and the values several contexts use (`Slug`, `SocialNetwork`, `Deliverable`, `FileFormat`, `VatMentions`).
- `<Context>/Application`: use cases `<UseCase>/{Command, Handler}`, views and ports. Shared ports (`Shared/Application`): `Atomic`, `Transaction`, `ImageStorage`, `ImageResizer` (+ `ResizedImage`).
- `<Context>/Infrastructure`: Doctrine repositories; in `Shared`, `DoctrineTransaction`, `Storage\GdImageResizer` (WebP, 1600 px max, 3200 for the hero) and `Storage\LocalImageStorage` (`var/share/images`); in `Identity`, the Security/Accounts adapters.
- `<Context>/Presentation`: controllers. Admin API goes under `/api/admin/…` with `MapRequestPayload` DTOs; `DomainExceptionListener` turns a domain exception into a 422 `problem+json`; `SameOriginGuard` refuses cross-origin writes on `/api/`; `RefreshAfterWrite` + `ApiPreload` return the refreshed GET payloads the admin asks for in `X-Refresh`; `AppShellController` serves the admin SPA on `/admin/{path}` and preloads its first API calls.
- Public pages: the controllers of `<Context>/Presentation/Web` and `Site/Presentation` render `templates/site/*.html.twig`, which extend `templates/site.html.twig` (SEO head: title, description, canonical, Open Graph, JSON-LD). `robots.txt` and `sitemap.xml` are controllers. Uploaded images are served by `MediaController` (`/media/images/{ulid}.webp`, immutable cache).

## M0 contexts and contracts

- `Shared/Domain`: `LocalizedText` {fr, en} (`in($locale)` falls back to the other side) and `Price` (cents, EUR).
- `Settings` context: single `Settings` row (sections Lessons/Production/Beats, online checkout, legal identity, VAT mentions, SEO, logo/hero image ULIDs, `searchIndexing` default off) and `LegalDocument` per `LegalKind` (versioned Markdown, FR + EN). Read through `Settings\Application\SettingsQueries`; a missing row means defaults (sections off). Checkout needs a complete legal identity (`LegalIdentityIncomplete`).
- Admin API: `/api/admin/settings[/sections|/checkout|/legal-identity|/general|/images/{logo|hero}]` and `/api/admin/legal[/{kind}]`; admin pages Settings and Legal texts.
- Default legal texts: `resources/legal/<kind>.<fr|en>.md` with `{placeholders}`, read through the `Settings\Application\LegalDefaults` port (`Settings\Infrastructure\Storage\MarkdownLegalDefaults`) and installed by `app:legal:install-defaults` (entrypoint, `make fixtures`, `make e2e`) because fixtures truncate `legal_document`. They are templates: a lawyer must review them before checkout goes live.
- Public site: localized routes `home`, `section`, `legal` (EN `/…`, FR `/fr/…`); `SectionGate::hiddenFromVisitors(Section)` gates each section (404 for visitors, banner for a signed-in admin); render through `SitePage::render`. Islands live in `assets/vue/presentation/site/islands/<Name>.vue`, mounted from `[data-island]`.
- e2e specs use `e2e/tests/support/test.js`, which fails any test on a CSP violation or when the keyboard focus is lost to the page. In the admin, `composables/useKeptFocus.ts` (called once in `AdminShell`) gives the focus to the control that replaces a removed one, and a button that saves or has reached its limit stays focusable: `aria-disabled` with `ignoreWhenUnavailable`, never `disabled` (`BaseButton`, `IconButton`). A new page or dialog joins `layout.spec.js`, with its long names in `support/long-names.js`.

## M1 Music

- `Music/Domain`: `Release` (English title, unique slug, `ReleaseType` single|ep|album, date, cover, localized description, `Track` and `PlatformLink` JSON lists, `smartLinkUrl`, `SpotifyEmbed`, one `featured` at most: `FeatureRelease` unfeatures the others), `Video` (`YoutubeId`, thumbnail fetched through the `VideoThumbnails` port, `Music\Infrastructure\Youtube\HttpVideoThumbnails`, failure = no thumbnail), `SocialLink`, single-row `MusicText` (tagline, manifesto, bio, hooks, portrait). `HttpsUrl` lives in `Shared/Domain`.
- A release comes out at midnight `Release::TIMEZONE` (Europe/Paris): `releaseAt()` is that instant, `isUpcoming($now)` compares to it, `ReleaseView::releaseAt` (ATOM, with offset) is the countdown target.
- `Music\Application\MusicQueries`: `home($now)` returns `HomeView`; admin reads `releases($now)`, `videos()`, `socialLinks()`, `text()`. Order endpoints demand exactly the existing id set (`OrderMismatch`).
- Image files go through `Shared\Application\Images` (`store()` a resized image, `discard()` the previous one after commit).
- `musicForm.ts` mirrors the `ReleaseType`, `Platform` and `SocialNetwork` cases; `AdminOptionsParityTest` fails when they drift.
- Admin API `/api/admin/music[/releases|/videos|/links|/text|/portrait]`, page `/admin/music` (`pages/MusicPage.vue`, logic in `musicForm.ts`).
- Public home: `HomeController` renders `templates/site/home.html.twig` partials; JSON-LD through `Music\Presentation\Web\MusicStructuredData`. Islands `Countdown`, `SpotifyPlayer`, `VideoFacade`: embeds load only after a click (CSP `frame-src` youtube-nocookie + open.spotify.com, no third-party request on load).
- Tests: `Tests\Support\FakeYoutube` decorates `http_client`; e2e `e2e/tests/music.spec.js`.

## M2 Lessons and Contact

- `Lessons/Domain`: `LessonOffer` (localized title and description, `OfferKind` single|pack, `sessions` 1 for a single and >= 2 for a pack, `LessonFormat` at-home|at-teacher|online, `minutes` 15..240 by 15, `Price`, position; the `LessonOfferDetails` VO validates), single-row `LessonsPage` (Markdown intro and FAQ). Ordered lists (releases, videos, links, offers) share `Shared\Domain\Positions` (`Positioned`, `OrderMismatch`) and `Shared\Presentation\Api\OrderPayload`.
- `Contact/Domain`: `ContactMessage` (name, email, `ContactTopic` general|lessons|production|beats, `offerRef` + `offerLabel` snapshot, body 10..5000 without control characters, locale en|fr, `receivedAt`, `handledAt`); kept three years (`app:contact:purge`, run by the entrypoint and a daily cron).
- `SendContactMessageHandler` stores and commits first, then the `ContactMails` port (`Contact\Infrastructure\Mail\SymfonyContactMails`, `templates/email/*`, sender `MAILER_SENDER`) notifies `Settings.contactEmail` (reply-to the visitor, skipped when empty) and acknowledges the visitor in their locale with a fixed text (no name or body echoed; limiters `contact_recipient` 3 a day per address and `contact_acknowledgement` 100 a day). A mail failure is logged with the message id and exception class only, never loses the message.
- Public `POST /api/contact` (no session, `SameOriginGuard`): `website` honeypot (201, nothing stored), rate limit 5 per 10 minutes per IP, an IPv6 /64 as one (`cache.contact_limiter`, a filesystem pool with `lock.factory`; `make e2e` clears it) -> 429 problem+json.
- Admin API `/api/admin/lessons[/page|/offers[/order]]` and `/api/admin/messages[/{id}/handled]`; pages `/admin/lessons` (`lessonsForm.ts`) and `/admin/messages` (`messagesList.ts`, unread badge).
- Public pages `/lessons` (`LessonsController`, gated by `SectionGate`, offers grouped by format, FAQ, JSON-LD `Service`) and `/contact` (always on, `ContactForm` island prefilled from `?topic=lessons&offer=<id>`). Buy buttons are "Contact me" links unless online checkout is on (M4).
- e2e `e2e/tests/contact.spec.js` (the test mailer is `null://`, so mail is not asserted there).

## M3 Production

- `Production/Domain`: `ProductionService` (localized title and description, `ServiceKind` mix|master|mix-master|production|arrangement|recording|other, `Pricing` fixed|quote, `Price` (fixed must be > 0, a quote may be 0 = "on quote"), `deliveryDays` 1..120 and `revisions` 0..10 both optional, position; `ProductionServiceDetails` validates), `PortfolioItem` (title, artist, at least one role, year 1990..2100, optional https listen link and cover image ULID, position; `PortfolioItemDetails` validates), single-row `ProductionPage` (Markdown intro, process, FAQ). Same ordering contract as Lessons.
- `Contact\Application\ContactOffers` resolves `?topic=&offer=` for lessons (`LessonsQueries`) and production (`ProductionQueries::service`); the controller prefill and `SendContactMessageHandler` both use it. A replaced or removed cover file is deleted after commit.
- Admin API `/api/admin/production[/page|/services[/order]|/portfolio[/order]|/portfolio/{id}/cover]`; page `/admin/production` (`productionForm.ts`, `components/production/*`; a cover can only be uploaded when editing an existing item).
- Public `/production` (`ProductionController`, gated by `SectionGate`, `ProductionCards`, JSON-LD `Service` with one `Offer` per service via `ProductionStructuredData`, process steps, portfolio, FAQ shared with Lessons through `_faq.html.twig`). Shared hero/card/FAQ styles live in `services.css`. Fixed services show "Contact me", quotes "Request a quote" (price hidden at 0 EUR), linking to `/contact?topic=production&offer=<id>` (fixed services become "Book & pay" when online checkout is on, M4).

## M4 Checkout (Stripe)

- `Sales/Domain`: `Order` (table `sales_order`; `ProductType` lesson|production|beat with `requiredConsents()`; `Sales\Application\ProductTypeSettings` matches it to its CGV (`LegalKind`) and `Section`; `OrderStatus` pending|paid|expired|withdrawn|refunded; reference `INJ-XXXXXX` from the ULID; snapshots of label, price, format, locale, consent sentences and the accepted CGV (`Terms` embeddable: version, FR/EN body, date), which the confirmation mail attaches; `pay(PaymentDetails)` is idempotent and throws `PaymentMismatch` on another amount or currency), `Invoice` (immutable, number `YYYY-NNNN` gapless per Paris year through `InvoiceSequence` locked `FOR UPDATE` in the payment transaction, seller and buyer snapshots, `VatCase` consumer|eu-business|non-eu-business with the mention from Settings), `Customer`, `Consent`, `FiscalYear`. Only lesson offers and fixed-price production services are sold; beats are sold per licence tier.
- `Sales\Application`: `StartCheckout` (the handler places the order and opens the payment page; `CheckoutChecks`, `DocumentSnapshot` and `CheckoutConsents` do the checks, frozen texts and consents; rules `CheckoutClosed`, `SectionClosed`, `ProductUnavailable`, `PriceChanged` when the price in cents shown on the page (`priceCents`) is not the current one, `MissingConsent`, `TermsChanged` when the CGV version shown on the page is no longer current; order committed first, then the gateway; a gateway failure expires the order and raises `PaymentUnavailable`), `ConfirmPayment` (lock the order, read the payment, pay, invoice, commit; then a second locked transaction sends the confirmation mail once, so overlapping deliveries never mail twice, and a mail failure propagates so Stripe retries), `ExpireCheckout`, `RecordRefund` (M5), `ResendConfirmation`, `PurgeAbandonedCheckouts` (`app:sales:purge`, entrypoint and host cron: expired orders older than 30 days); `SalesQueries` (orders, invoice, revenue book, totals with the EU digital and online-lesson thresholds). Ports: `PaymentGateway`, `SalesMails`, `SalesDocuments`, `ConsentTexts`, `CheckoutUrls`, `CheckoutProducts`, `Atomic` (implemented by `DoctrineTransaction`). A handler that reads a row, waits (platform lookup, file storage) and writes it back takes the row again with the repository's `lock()` inside `Atomic`, so a write made meanwhile is kept (`RefreshReleaseLinks`, `UploadBeatFile`, `RemoveBeatFile`, `ExpireCheckout`).
- Adapters: `Sales\Infrastructure\Payments\HttpStripeGateway` (HttpClient, no SDK, card only, sessions expire after 31 minutes), `Sales\Infrastructure\Documents\DompdfSalesDocuments` (invoice and CGV PDFs, `templates/pdf/*`, labels in the `documents` translation domain), `Sales\Infrastructure\Mail\SymfonySalesMails` (confirmation with consents, invoice and CGV attached), `Sales\Infrastructure\TranslatedConsentTexts` (`sales.consents.<kind>` in `messages`) and `RoutedCheckoutUrls`.
- Public: `POST /api/checkout` (no session, `SameOriginGuard`, 10 per 10 minutes per IP, `cache.checkout_limiter`) -> 201 `{url}`; `POST /webhooks/stripe` (raw body, `Sales\Presentation\Web\Webhooks\StripeSignature` verifies `Stripe-Signature`, events completed / async_payment_succeeded / expired / charge.refunded / charge.refund.updated); pages `/checkout/{productType}/{productId}` (noindex, 404 when checkout or the section is off or the product is not sellable; `CheckoutForm` island with three unticked consents and "Order with obligation to pay"), `/checkout/success?order=`, `/checkout/cancel?order=`. Buy buttons read "Book & pay" when checkout is on (quote services keep "Request a quote"), "Contact me" otherwise.
- Admin: `/api/admin/orders[/{id}|/{id}/invoice|/{id}/resend|/export|/totals]`, page `/admin/orders` (`ordersView.ts`, `components/orders/*`); the export is the revenue book CSV (BOM, `;`).
- Stripe keys: `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` from env, empty in `.env`, never in git (`deploy/README.md` lists the webhook URL and events). Dev and test use `Tests\Support\Payments\FakeStripe` (decorates `http_client`, so dev never reaches real Stripe) and the dev/test-only pages `/_fake-checkout/{session}` (Pay signs a `checkout.session.completed` event and sends it through the real webhook).
- e2e `e2e/tests/checkout.spec.js` (the test mailer is `null://`, so the confirmation is asserted through the admin "Sent on").

## M5 Withdrawal, refunds and credit notes

- Withdrawal (L221-18): `Order::withdraw` only from `paid`, lessons and production (beats waive it), until the end of the 14th day after the Paris payment date (`withdrawalLastDay()`); exceptions `WithdrawalNotAllowed`, `WithdrawalPeriodOver`. `WithdrawalRequest` (table `withdrawal_request`, one per order). Use cases `PreviewWithdrawal` (changes nothing), `RequestWithdrawal` (order found by reference AND email, else the generic `NoMatchingOrder`; commit, then acknowledgement to the customer and notice to `contactEmail`; a mail failure keeps the withdrawal and leaves `acknowledgedAt` null), `ResendWithdrawalAcknowledgement`.
- Public `/withdrawal` and `/fr/withdrawal` (`WithdrawalController`, island `WithdrawalForm.vue`: form, confirmation, done with the receipt time); `POST /api/withdrawal/preview` and `/api/withdrawal` (no session, `SameOriginGuard`, `withdrawal` limiter 5 per 10 minutes per IP shared by both, `cache.withdrawal_limiter`, applied through `Shared\Presentation\Api\IpRateLimit` like the checkout limiter, 429 messages in the `exceptions` domain; `^/api/withdrawal(/preview)?$` is PUBLIC_ACCESS in `security.yaml`). The footer link "Withdraw from a contract here" is always shown, so recent buyers keep it when checkout is switched off. The period end (`Order::withdrawalLastDay`) is paid day + 14, moved to the next working day when it falls on a weekend or a French public holiday (`Sales\Domain\WorkingDay`, Easter computed in PHP, no ext-calendar).
- Refunds: `RefundOrder` (admin, paid|withdrawn, 0 < amount <= remaining) only asks Stripe (`PaymentGateway::refund`, idempotency key `orderId-refundedCents-amount`); the `charge.refunded` and `charge.refund.updated` webhooks run `RecordRefund`, the single source of truth (also covers dashboard refunds): lock the order, for each `succeeded` Stripe refund not yet credited (pending ones wait for `charge.refund.updated`) call `Order::refund` and issue a `CreditNote` (number from the same `InvoiceSequence`, idempotent by `stripeRefundId`), then mail it with its PDF (a mail failure answers 500 so Stripe retries; a refund before the payment is recorded answers 503). The webhook fetches refunds through `PaymentGateway::refunds`. `Order.refundedCents`; status `refunded` only when fully refunded. Credit note amounts are stored positive and printed negative.
- `LegalIdentity.vatNumber` (optional, shown on invoices and credit notes). The Terms snapshot freezes the CGV with placeholders filled at checkout.
- Admin: `POST /api/admin/orders/{id}/refunds` (202 `{refundId}`), `GET /api/admin/orders/{id}/credit-notes/{creditNoteId}` (PDF), `POST /api/admin/orders/{id}/withdrawal/resend`; order detail shows the withdrawal, credit notes and a refund modal with a pro-rata helper; the CSV export has a `kind` column (Facture|Avoir, credit notes negative).
- `FakeStripe` answers `POST` and `GET /v1/refunds` and itself sends the signed `charge.refunded` to the webhook. e2e: `checkout.spec.js` (buy, withdraw from the footer link, admin refund, credit note PDF).

## M6 Beats

- `Beats/Domain`: `Beat` (English title <= 120, unique editable slug, bpm 40..300, `MusicalKey` (24), up to 8 tags, optional cover image ULID, public preview, private `mp3`/`wav`/`stems` files as `BeatFile` {id, originalName, size, mimeType}, `visible` default false, `soldExclusivelyAt`, position), `LicenceTier` (localized name and Markdown summary, price > 0, at least one `Deliverable`, optional stream/copy/video caps, `exclusive`; only one exclusive tier, `OneExclusiveTier`), single-row `BeatsPage` (Markdown intro and FAQ). A beat is listed when visible, not sold exclusively and it has a preview; it is purchasable for a tier when it also has every deliverable of that tier.
- Files: `Shared\Application\PrivateFileStorage` (`LocalPrivateFileStorage`, `%kernel.share_dir%/private`, never served) and `AudioStorage` (`LocalAudioStorage`, `%kernel.share_dir%/audio`, served by `AudioMediaController` at `/media/audio/{ulid}.mp3` with Range support). Magic bytes and size limits are checked by `UploadCheck` (`config/packages/beats.yaml`: preview 20 MB, mp3 50 MB, wav 500 MB, stems 2 GB). Uploads move the file, a failed commit deletes the new file, a replaced or deleted file goes after commit. The JSON never exposes private paths or ids.
- Large uploads: `docker/php/app.ini` raises the PHP limits (2G uploads, 1800 s input time) and puts `upload_tmp_dir` on the share volume; the Caddy rule for `/api/admin/beats/{id}/files/` is documented in `deploy/README.md` (the server is not touched by the repo).
- Admin: `/admin/beats` (`BeatsPage.vue`, `components/beats/*`, `beatsForm.ts`, `uploadState.ts`, `vue/application/useFileUpload.ts` with XHR progress, cancel and a beforeunload guard); API `/api/admin/beats[/page|/order|/tiers[/order|/{id}]|/{id}[/cover|/preview|/files/{mp3|wav|stems}]]`.
- Public `/beats` and `/fr/beats` (`BeatsController`, `BeatFilter` server-side filters, `BeatTable` island with one shared `<audio>`, comparison table of tiers, FAQ, JSON-LD `MusicRecording`; CSP `media-src 'self'`). The section stays off in production until the SACEM answer. Every Buy button is "Contact me" to `/contact?topic=beats&offer=<beatId>` (`ContactOffers` resolves listed beats); with online checkout on the button opens the M7 licence picker.
- e2e `e2e/tests/beats.spec.js`: tier and beat created, preview and mp3 uploaded, section on, the visitor plays the preview and reaches the prefilled contact form, private URLs are not reachable.
- Dashboard `sectionRows` counts beats.

## M7 Beat checkout

- A beat is bought as beat + licence tier: page `/checkout/beat/{beatId}?tier={tierId}`, `POST /api/checkout` takes `priceCents`, `tierId` and `licenceVersion` (the licence version shown on the page; another one raises `LicenceChanged`, like `TermsChanged`, and the `licence` consent sentence records it); `CheckoutProducts` sells it only when it is listed and `purchasableAs(tier)` (label "<title> — <tier>", tier price), else `ProductUnavailable`. `StartCheckout\CheckoutChecks` freezes the licence text (`LegalKind::Licence`, placeholders filled by `DocumentSnapshot`) and `StartCheckoutHandler` keeps it through `Order::placeBeat(product, LicenceSnapshot, ...)` (other products use `Order::place`, no licence): nullable JSON column `sales_order.licence` (`LicensedBeat` + `Terms`), plus `exclusiveConflictAt` and `conflictNoticeSentAt`.
- `ConfirmPayment` issues the invoice through `Sales\Application\InvoiceIssuer` (sequence, seller and VAT mentions read from `SettingsQueries`), then calls Beats' `SellBeat` in the same transaction: it locks the Beat row, marks it sold at the payment date for an exclusive tier (the only place that does) and answers whether it was already sold exclusively; such a sale is still paid and invoiced but flagged `exclusiveConflictAt` (a deleted beat flags nothing). After the confirmation mail, a third locked transaction sends `SalesMails::exclusiveConflict` to `contactEmail` once (`conflictNoticeSentAt`; a failure is retried by Stripe without resending the confirmation) so Louis refunds through the refund flow.
- Licence PDF: `SalesDocuments::licence` (`templates/pdf/licence.html.twig`, labels `licence_document.*`; term, territory, sync uses and the 50 % composer share are fixed statements in the `documents` domain, to review with the lawyer); the beat confirmation mail attaches invoice, CGV and licence and lists the download links.
- Downloads: `GET /download/{orderId}/{mp3|wav|stems|licence}` signed with `UriSigner` (7 days, `DownloadLinks` port, `SignedDownloadLinks`), checked by `DownloadGate`; 403 bad signature or unpaid order, 410 expired page (`DownloadLinkExpired` rendered by `ExpiredDownloadPage`), 404 unknown order, deliverable or file (`Downloads` resolves the beat's current file through `Beats\Application\BeatStoredFiles`, whether the beat is still listed or not); attachment, no PHP time limit; `PrivateResponses` makes the download routes and `checkout_success` `private, no-store`, noindex; `/download/` disallowed in `robots.txt`. The success page shows fresh links for a paid beat order only during the 7 days after payment (then the "ask for a new link" text); admin order JSON has `licence`, `exclusiveConflictAt`, `downloads`, and `GET /api/admin/orders/{id}/licence` serves the PDF. Behind a proxy, trusted proxies must make scheme and host match at signing and click time.
- Public `/beats`: with checkout on, Buy opens the `BeatTable` licence picker (`licencePicker.ts`, row `licences`/`buy` from `CheckoutTierOptions`; without JS it links to the cheapest purchasable tier); the checkout page has a tier switcher (`CheckoutTierOptions::page`). The language switch only rebuilds localized routes (others go to the home page). Consent texts `sales.consents.digital-waiver` and `licence` need a lawyer review with the CGV.
- e2e `e2e/tests/beats-checkout.spec.js`.

## M4b Links and SEO

- `Links/Domain`: `BioLink` (localized label <= 80, `HttpsUrl`, optional `SocialNetwork` icon, highlighted, visible, `clicks`, position). Shown at the end of the home page, after the manifesto (`templates/site/_links.html.twig`, `#links`, "Listen & follow"): visible bio links as large buttons (highlighted = red primary) then the M1 social links as an icon row, hidden when both are empty; the hero has a "Links" button to `#links`. There is no separate links page (`/links` is a 404; the admin Links page shows `${origin}/#links` to share). Every button points to `GET /go/{id}` (`Links\Presentation\Web\GoController`), which runs `CountBioLinkClick` (one atomic `UPDATE ... clicks = clicks + 1 ... RETURNING url`, no entity load, no session, no cookie, no IP) and answers 302 to the stored https URL only; a `HEAD` answers the same redirect without counting; hidden or unknown id is a 404. `/go/` is disallowed in `robots.txt` and answers `X-Robots-Tag: noindex`.
- `Seo/Domain`: `PageSeo` per `PageKey` (lessons|production|contact; title <= 70, description <= 170, optional share image). Home keeps `Settings.seoTitle`/`seoDescription`. `Site\Presentation\SiteLayout` picks the override by route name, so renaming those routes drops it. `Settings.googleSiteVerification` is the token only (`/^[A-Za-z0-9_-]{10,100}$/`).
- Head: canonical, hreflang en/fr/x-default, Open Graph with sized absolute image (default `public/og-default.png`), JSON-LD `MusicGroup`, `WebSite` (home), `BreadcrumbList`. Sitemap has alternates, legal `lastmod` and release covers. 404 uses the full site layout (`ErrorPageLocale` sets the locale from the path); other errors use a DB-free `error.html.twig`.
- Admin: `/admin/links` (`LinksPage.vue`, `linksForm.ts`) and `/admin/seo` (`SeoPage.vue`, `seoForm.ts`); API `/api/admin/links[/order|/{id}]`, `/api/admin/seo[/{key}[/image]]`.
- e2e `e2e/tests/links.spec.js` (the visitor clicks from the home page). ErrorPageTest boots a non-debug kernel: clear `var/cache/test<TOKEN>` after changing a service constructor.

## M8 Smart links

- `Release` gains `upc` (`Music\Domain\Upc`: 12 or 13 digits, GTIN check digit, `InvalidUpc`, unique `UpcTaken`), `linksCheckedAt`, `hiddenPlatforms`; `PlatformLink.source` (`LinkSource` manual|auto|search, a JSON value). `Release::applyFoundLinks` keeps manual links over found (auto or search) ones, replaces only the found links of platforms whose finder answered, never re-adds a hidden platform. Changing the UPC drops the found links.
- Port `Music\Application\PlatformFinder` (`find(ReleaseLookup {upc, title, type})` -> `FinderResult` found|notFound|failed, with the `LinkSource` of a found link), adapters `Music\Infrastructure\Platforms\{Deezer,AppleMusic,Spotify,Tidal}Finder` (HttpClient, 5 s timeout, token cached per platform and client id). Links are rebuilt from the platform's album id on its own host, never copied from the answer; an answer without the expected shape is a failure (keeps the previous link), not a miss. A release keeps one manual link per platform (`DuplicatePlatform` 422); home and listen page buttons go through the counted `/listen/{slug}/{platform}`. Deezer and Apple need no key; Spotify and Tidal need `SPOTIFY_CLIENT_ID/SECRET` and `TIDAL_CLIENT_ID/SECRET` (empty = not configured, skipped). Odesli is not used. Other platforms stay manual.
- YouTube Music and YouTube (no UPC lookup): one `Music\Infrastructure\Platforms\YoutubeFinder` class registered twice in `services.yaml` (priorities 5 and 4, after Tidal), both asking the shared `YoutubeTracks`, which remembers the answer for the last `ReleaseLookup` instance (the handler builds one per refresh), so a refresh makes ONE YouTube Data API v3 `search` call (type video, `safeSearch=none`, `q` = `%brand% <title>`, 100 of the free 10,000 quota units a day), plus a second one when it matches nothing: the 50 newest videos of the Topic channel (`channelId` = container parameter `youtube_topic_channel`, `order=date`), because YouTube answers no item at all to a query holding a swear word ("We are fucked"), even with SafeSearch off and inside the channel with `YOUTUBE_API_KEY` sent in the `X-Goog-Api-Key` header, never in the URL (empty = not configured). The API never returns the auto-generated album playlists (`OLAK5uy_…`), so the finder links the release's track on the auto-generated topic channel: video id `/^[A-Za-z0-9_-]{11}$/`, channel exactly `<brand> - Topic` (case-insensitive; the artist's own channel holds promos and shorts), and the same title once both are lowercased with punctuation collapsed. When no Topic track has the release title (an album or EP), one `videos` call (1 quota unit) reads the full descriptions of the Topic tracks found and keeps the first whose album line (the line after `<track> · <artists>` in YouTube's auto-generated description) equals the release title: the link is then a track of the album (the album page id is not exposed by the API). Titles are HTML-decoded first (`&#39;`). The links `https://music.youtube.com/watch?v=<id>` and `https://www.youtube.com/watch?v=<id>` carry `LinkSource::Search`; for an album or EP the YouTube link (not YouTube Music) is the album playlist `https://www.youtube.com/playlist?list=OLAK5uy_…`, read from the found track's public watch page (`YoutubeTracks::albumOf`, `PlatformApi::text`; the API does not expose it), kept only when the page holds exactly one such id, else the track link; the admin shows the badge "Found by search" (tooltip "Matched by title: check it") and the hide button. A 403 quotaExceeded or any HTTP error is a failure (keeps the previous link). A title change in `Release::edit` drops the search links and resets `linksCheckedAt`. The channel is matched by name only (a homonym band's Topic channel would match; the test table records it). The container parameter `brand` also feeds the Twig global.
- `RefreshReleaseLinks` (admin button `POST /api/admin/music/releases/{id}/links/refresh`, `PUT .../hidden-platforms`) and `app:music:refresh-links` (host cron, not run at start-up): due when never checked, recent (120 days) or upcoming, or older with a missing platform and unchecked for 7 days.
- Public `/listen/{slug}` and `/fr/listen/{slug}` (`ListenController`, `listen.html.twig`, indexable, in the sitemap, JSON-LD MusicAlbum/MusicRecording; the M1 social links follow the platforms as an icon row, `_socials.html.twig`, shared with the home hero); buttons go through `GET /listen/{slug}/{platform}` (`ListenClickController`, 302, one atomic upsert into `release_link_click`, no session, no IP, HEAD not counted, noindex, disallowed in robots). The home "Listen" and "All platforms" buttons point to it when a release has a link or a UPC.
- `GET /latest-music` (`LatestMusicController`, the stable link for social bios, 302 `no-store`, noindex): the featured release's pre-save `smartLinkUrl` while it is upcoming (or when it has no links and no UPC), else its `/listen/{slug}`; no featured release goes to the home page.
- Tests: `Tests\Support\FakePlatforms` decorates `http_client`; dev fixtures use them; e2e `e2e/tests/listen.spec.js`.

## M9 Image framing

- Non-destructive focus point per uploaded image: `Shared\Domain\ImageFocus` (table `image_focus`, image ULID primary key, x and y 0..100 in steps of 5, `InvalidFocus` 422; 50/50 is the default and stores no row). `SetImageFocus` (404 when the file is not in `ImageStorage`; 50/50 deletes the row); `Images::discard` also forgets the focus. Reads through `ImageFocusQueries`.
- Admin API `GET|PUT /api/admin/images/{id}/focus` -> `{id, x, y}` (GET answers 50/50 for an unknown image, PUT checks the file); `GET /api/admin/images/focus` lists every stored focus (the admin thumbnails read it once).
- Public: Twig `image_focus(id)` (`Site\Presentation\ImageFocusClasses`, a `ResetInterface` memo loaded once per request) returns `fx-35 fy-60` or ''; the `_image.html.twig` macro appends it, `BeatRows` carry the ready-made `coverClass` for the server row and the `BeatTable` island. `base.css` sets `object-position: var(--fx, 50%) var(--fy, 50%)` on `img` and generates `.fx-0..100` / `.fy-0..100` (step 5), so there are no inline styles (CSP).
- Admin: `vue/presentation/ui/FocusPicker.vue` (click, drag, arrows, Shift = 25, Home/End = left/right edge, Page Up/Down = top/bottom edge), `vue/presentation/admin/components/shared/ImageFramingModal.vue` (`v-model:open`, `image-id`, `kind`; the picker and Save wait for the stored focus), composables `useImageFraming(kind, urlOf)` / `useImageFocus` (one shared list of focuses), `domain/focusPoint.ts`, `domain/imageFraming.ts` (slot frames: hero phone 1:1 + desktop 16:9, covers 1:1, portrait 4:5; the modal opens after an upload when the ratio differs by more than 2%, always for the hero) and an "Adjust framing" button wherever an image exists. Logo and SEO share images have no picker.
- e2e `e2e/tests/framing.spec.js`.

## Exception tracking

`sentry/sentry-symfony` (bundle in prod and test only) reports to the self-hosted GlitchTip when `SENTRY_DSN` is set; empty or absent, nothing is sent.

- Sent: unhandled exceptions of requests and console commands (with the command's name), Monolog records at `error` or above (their message template, or their exception), with environment `prod` and release `SENTRY_RELEASE` (the image `TAG`, set by `deploy/compose.yaml`).
- Dropped by `Shared\Infrastructure\Monitoring\ErrorEventFilter` (`before_send`): domain exceptions, sign-in and access refusals, HTTP exceptions under 500, database unique violations. A new `kernel.exception` listener is declared in `ErrorEventFilterGuardTest`.
- Removed: user, headers, cookies, request body, query string, server variables, log context and extras, the command line, breadcrumbs, stack frame variables. `ExceptionMessageScrubber` replaces the messages of an exception chain holding a database, HTTP client, mailer or Mime exception by the class names, and drops the text of its log.
- The tracker is given 1 s to connect and 2 s in all per event.
- Tests use `Tests\Support\FakeErrorTransport`: PHPUnit, the e2e stack and CI never contact the tracker, whatever `SENTRY_DSN` holds.

## Accounts & security

- Sign-in = Injust accounts (the shared Authentik, brand "Injust" at `accounts.injustmusic.com`, project `~/Sites/mossyleaf-studio/accounts`), OIDC code flow + PKCE, client id `injust`. Only accounts whose `groups` claim contains `OIDC_REQUIRED_GROUP` (`injust`) get in; dev leaves it empty.
- Dev and e2e use the mock OIDC server (`oidc` service, path `/injust`): type any username plus claims such as `{"email": "editor@injust.test", "groups": ["injust"]}`. PHPUnit uses `Tests\Support\FakeAccounts` (decorates `http_client`), `SignsInClient` and `ActsAsUser`.
- `/`, `/media`, `/robots.txt` and `/sitemap.xml` are public and start no session; `/admin` and `/api/` need `ROLE_USER`.

## Frontend — `assets/`

- `site.ts` → public styles and islands (`vue/presentation/site/islands/`).
- `admin.ts` → `vue/presentation/admin/AdminShell.vue` + `router.ts` → `vue/presentation/admin/pages/*` (components in `vue/presentation/admin/components/<area>/`, the ones of several areas in `shared/`).
- `auth.ts` → `vue/presentation/auth/LoginPage.vue`.
- TypeScript: every script of `assets/` is a `.ts` file and every component has `<script setup lang="ts">` (house rule `untyped-front`, `bin/rules_local.py`). Templates are strict (`vueCompilerOptions` of `tsconfig.json`): an unknown component, prop or event fails `make lint-js`. The props PHP gives to the islands and to the sign-in page are typed in `domain/`. `make lint-js` runs ESLint and `vue-tsc`. The types of what the API sends live in the `domain/` file of their area (those of several areas, `Cents` included, in `domain/cents.ts`); amounts in cents are `Cents`.
- Layers of `vue/`, enforced by `make depcruise` (`.dependency-cruiser.cjs`):

| Folder of `vue/` | Holds | May import |
| --- | --- | --- |
| `domain/` | Rule files, flat, with their tests | `domain/` |
| `infrastructure/` | `http.ts` transport and `api/`; for the admin only, the response memory, `useApi`, `sendFile`, `useSession` and the `api/` files built on them | `domain/`, its own folder, packages |
| `application/` | Composables: the loads, actions and state of a page, a form or a player, the toasts, the text of an error | `application/`, `infrastructure/`, `domain/`, `i18n/`, packages |
| `presentation/` | Components, pages, islands, DOM composables, styles | `presentation/`, `application/`, `domain/`, `i18n/`, packages |
| `i18n/` | Translations and the formatters that follow the language of the page | `domain/`, its own folder, packages |

A new file goes by what it does: a rule without Vue or network in `domain/`; a request in `infrastructure/api/<area>.ts`; state or a use of those requests in `application/`; anything rendered or touching the DOM in `presentation/`; a text or a language-dependent format in `i18n/`. `site/` and `admin/` never import each other, and `site/` never reaches the response memory or `vue-i18n`: the requests of the public site go through `http.ts`, `api/siteForms.ts`, never `useApi`.

- Shared UI in `vue/presentation/ui/` (thin Reka UI wrappers, Lucide icons); `vue/presentation/composables/` holds DOM helpers; admin tokens and base styles in `styles/`.
- Never hardcode a user-visible string: `vue/i18n/<locale>/*.json`; `vue/i18n/locales.test.ts` checks every key exists in both `en` and `fr`.

## Git

One PR per feature, squash-merged into `main`; its title is a conventional commit message. No co-author lines.

## Done

A task is ready for its pull request when `make gate` is green → branch + PR → CI `gate` green → squash-merge (the push to `main` only warms the caches) → `make release` → CI green on the tag (it publishes the image and the release notes) → `make deploy`.

## Verification

The `verify-injust-web` skill ([SKILL.md](.claude/skills/verify-injust-web/SKILL.md)) drives the app the way a user does and captures proof.

- **Use**: before saying a change works, drive the feature it touches with the matching file in `.claude/skills/verify-injust-web/features/`.
- **Update**: `features/` lists every feature and every way to reach it. A change that adds, removes, renames or moves anything the user sees or clicks updates it in the same commit.
