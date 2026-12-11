---
name: verify-injust-web
description: Drive the Injust website (music site with public Twig pages and Vue islands, plus an admin; lessons, production, beats store, contact, fake Stripe checkout) in a headless browser inside an isolated Docker stack, and prove a user path with screenshots, database rows and Mailpit mails. Use to check that a change to the public pages, checkout, contact or admin works as visitors and the artist see it.
---

# Verify injust-web

Injust's site: a public music home (`/`, French at `/fr/...`) with optional sections lessons, production and beats (off until switched on in `/admin/settings`), a contact form, Stripe-style checkout (a fake Stripe in dev and test), and an admin SPA under `/admin`. This skill runs a private copy and drives it like a user, through one helper: `scripts/verify`, run from the repo root (any folder of the worktree works).

## Isolation

The helper pins `COMPOSE_PROJECT_NAME=verify-injust-web` and its own ports (`VERIFY_PORT_BASE`, default 21040): HTTP 21040, Vite 21041 (unused), mock accounts 21042, Mailpit 21043, Postgres 21044. The image is tagged `verify-injust-web-dev`, volumes and network belong to project `verify-injust-web`. Never run bare `make up`, `make e2e` or `docker compose` here: the compose file is named `injust-web` and would hit the developer's stack and database. For another docker command use `docker compose -p verify-injust-web`.

## Launch

```bash
.claude/skills/verify-injust-web/scripts/verify up
```

First run: builds the image tag, installs vendor, node_modules and e2e/node_modules in the worktree (gitignored), builds assets into `public/build-e2e`, starts database, mock accounts, Mailpit and `php-e2e` (APP_ENV=test), migrates, loads the e2e fixtures and the default legal texts, clears the contact limiter. About 2 minutes, less once installed. Ready means `doctor` passes.

Two differences from `make e2e`, both set in `compose.verify.yaml`: `php-e2e` is published on port 21040, and its mailer is `smtp://mailpit:1025` instead of the test default `null://`, so mails can be read. The browser runs in the Playwright container on the stack's network and reaches the app at `http://php-e2e`; assets are the built ones, so after changing `assets/` run `up` again. PHP and Twig changes are live. The Vite dev server is not used.

## Doctor

```bash
.claude/skills/verify-injust-web/scripts/verify doctor
```

Read only. Checks the services run under project `verify-injust-web`, port 21040 is published by that project's `php-e2e`, built assets exist, `/` answers 200, Mailpit and the mock accounts answer. Run it first and whenever a run behaves oddly. `scripts/verify reset` reseeds the database, legal texts, Mailpit and the contact limiter.

## Drive

Write a steps file in the worktree (the scratch spot is `.claude/verify-evidence/`) and run it:

```bash
.claude/skills/verify-injust-web/scripts/verify run path/to/steps.mjs
```

The file default-exports an async function and needs no imports. It receives:

- `page`: the admin's page (baseURL `http://php-e2e`, en-GB, 1440x900). `await signIn()` signs it in through the OIDC mock and ends on `/admin/`.
- `visitor()`: a new page in a fresh context with no session, for the public side.
- `expect`: Playwright's `expect`.
- `shot(name, from = page)`: full-page screenshot into the run folder.
- `mails()`, `clearMails()`: Mailpit messages (`To`, `Subject`, `ReplyTo`, `Attachments`).
- `context`, `browser`, `dir` for anything else.

This site has few `data-test` hooks: use roles, labels, form `name` attributes and the CSS classes the e2e specs use (`.offer`, `#checkout-email`, `#consent-terms`, `.contact-send`, `.beat-row`, `.rows__item`). Read `e2e/tests/*.spec.js` for the working selectors. Runnable examples: `examples/book-a-lesson.mjs` (switch checkout on, book and pay a lesson through the fake Stripe, read the mail, see the paid order in the admin), `examples/contact-the-artist.mjs` and `examples/tour.mjs` (every screen and dialog of the map; run `scripts/verify reset` first). The existing specs run with `scripts/verify spec checkout.spec.js` (project `desktop`; add `--project=mobile` arguments as needed).

Every page the helper opens fails the run on a server 500 error, a page error or a content security policy violation (listed at the end). Do not drive a real sign-in or open the stack from a browser on the Mac: the login redirect points to `http://oidc:8080`, which only resolves inside the Docker network.

## Evidence

Each `run` prints `shot <path> at <url>` lines and writes to `.claude/verify-evidence/<yyyymmdd-hhmmss>/` (gitignored, kept by `down`). On an exception it writes `failure.png` and exits 1. A proof contains: the UI path with a screenshot after each action; the stored result from `scripts/verify sql "select ..."` (database `app_e2e_test`; tables `sales_order`, `contact_message`, `music_release`, `settings`, `beat`, `lesson_offer`); and the mails from Mailpit (also http://localhost:21043).

Do not set state through the API instead of the click for the path under proof. Preconditions that are not under proof (legal identity filled, a section switched on) may use `page.request.put('/api/admin/settings/...')` like the e2e specs do, and say so. The only mocks are the fake Stripe pages `/_fake-checkout/...` and the fake platform and YouTube clients of the test environment. No real payment, mail or sign-in is reached.

## Cleanup

```bash
.claude/skills/verify-injust-web/scripts/verify down
```

Runs `docker compose -p verify-injust-web down -v` (containers, network, database volume of this project only). Vendor, node_modules, built assets and the evidence folder stay. Check with `docker ps -a --filter name=verify-injust-web` and `lsof -nP -iTCP:21040-21044 -sTCP:LISTEN`. Run it also after a failed attempt.

## Features

`features/README.md` indexes every feature with the words on screen, one file per screen or area: read it, then the file you need. If a journey fails for a missing precondition, report it; do not weaken it.

## Not covered

Dev mode with Vite hot reload, French admin, real Spotify, Tidal, YouTube or Stripe, the mobile project, and PDF content beyond "an attachment exists".
