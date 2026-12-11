# Outside the window: webhooks, media, console commands

Behaviour with no screen.

## Sub-features

- `out-robots` `/robots.txt`; `out-sitemap` `/sitemap.xml` (indexing off by default keeps the site out of search results via the page head).
- `out-media` images `/media/images/<id>.webp`, preview audio `/media/audio/<id>.mp3`.
- `out-webhook` `POST /webhooks/stripe`: verifies the `Stripe-Signature` and handles completed, async payment succeeded, expired, charge refunded and refund updated events; the fake Stripe signs and sends them.
- `out-redirects` `/latest-music`, `/go/<id>`, `/listen/<slug>/<platform>`.
- `out-fake` dev and test only: `/_fake-checkout/<session>` and its Pay.
- `out-commands` console commands: `app:music:refresh-links` (find platform links from UPCs), `app:contact:purge` (messages older than 3 years), `app:sales:purge` (expired unpaid checkouts older than 30 days), `app:legal:install-defaults`.
- `out-limits` checkout 10 per 10 minutes per address; contact acknowledgements 3 per day per address.

## How to get to it (user POV)

- Search engines, Stripe and cron call these; the entrypoint and a daily cron run the purge commands.

## Driving it with scripts/verify

- **Crawlers.** `/robots.txt` and `/sitemap.xml` answer 200 (proven).
- **Webhook.** an unsigned `POST /webhooks/stripe` is refused with 4xx (proven).
- **Commands.** `docker compose -p verify-injust-web exec -T php-e2e php bin/console app:contact:purge --env=test` (not run).

## Gotchas

- Only crawlers, the unsigned webhook refusal and the fake payment were driven; media, commands and limits were not.
