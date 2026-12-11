# Contact (public form)

`/contact`: a visitor writes to the artist, optionally from a lesson, production or beat offer. The message is stored, mailed to the contact email when one is set, and acknowledged to the visitor.

## Sub-features

- `contact-head` title "Contact" and lead.
- `contact-form` fields Name (`#contact-name`), Email (`#contact-email`), Topic, "About" offer chip with a remove button, Message (`#contact-body`, 10 to 5000 characters), "Send" (`.contact-send`).
- `contact-offer` `?topic=lessons&offer=...` prefills the topic and shows the offer (`.contact-offer-name`).
- `contact-done` "Message sent" panel (`.contact-done`); validation errors under the fields.
- `contact-trap` hidden field `website`: filled means nothing is stored.
- `contact-fallback` text with the contact email when JavaScript is off.
- `contact-mails` "Injust: your message was received" to the visitor; "New message from {name} ({topic})" to the contact email, Reply-To the visitor.

## How to get to it (user POV)

- Header Contact, footer Contact, "Contact me" or "Request a quote" buttons on offers and beats, `/contact`, `/fr/contact`.

## Driving it with scripts/verify

Preconditions: baseline; for the notice mail set Settings > Contact email; `await clearMails()`.

- **Send.** fill `#contact-name`, `#contact-email`, `#contact-body`, click `.contact-send`; `.contact-done` visible.
- **Empty submit.** click `.contact-send` with nothing filled: errors show (tour screenshot `06-contact-empty`).
- **Mails.** `mails()` has two: the acknowledgement and the notice (Reply-To the visitor).
- **Stored and admin.** `scripts/verify sql "select name, email, topic, handled_at from contact_message"`; `/admin/messages` shows `.message`.

## Gotchas

- Proven by the tour and `examples/contact-the-artist.mjs`; the offer prefill and honeypot were not driven (see `e2e/tests/contact.spec.js`).
- Without a contact email only the acknowledgement is sent. Limits: 3 acknowledgements a day per address; `reset` clears the limiter.
- The honeypot answers as if sent; assert the missing row.
