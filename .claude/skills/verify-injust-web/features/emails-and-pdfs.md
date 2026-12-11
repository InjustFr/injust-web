# Emails and PDFs

Plain-text and HTML mails in pairs, and the PDFs they carry. Here everything goes to Mailpit (`php-e2e` mailer is Mailpit, unlike `make e2e`).

## Sub-features

- `mail-notice` "New message from {name} ({topic})" to the contact email, Reply-To the visitor.
- `mail-ack` "Injust: your message was received" to the visitor.
- `mail-confirmation` "Injust: your order {reference} is confirmed" to the buyer with invoice, terms (and licence for beats) attached; resent by "Resend confirmation".
- `mail-conflict` exclusive conflict alert to the owner when an exclusive beat was sold twice.
- `mail-withdrawal` withdrawal acknowledgement to the buyer and notice to the owner; resent by "Resend acknowledgement".
- `mail-credit` credit note with PDF attached once Stripe confirms a refund.
- `pdf-invoice` bilingual invoice `2026-0001`; `pdf-credit` credit note; `pdf-terms` terms of sale with version and date; `pdf-licence` beat licence (also "Licence (PDF)" on the thank-you page).

## How to get to it (user POV)

- Send the contact form, pay an order, withdraw, refund; PDFs by "Open invoice", "Licence PDF", "Credit note ..." in admin Orders and by the mail attachments.

## Driving it with scripts/verify

- **Read.** `await mails()`: `To`, `Subject`, `ReplyTo`, `Attachments` (count); body at `http://mailpit:8025/api/v1/message/<ID>`; from the Mac http://localhost:21043.
- **Contact.** two mails after a contact send with a contact email set (proven).
- **Confirmation.** one mail to the buyer, 2 attachments for a lesson (proven).
- **Withdrawal.** acknowledgement and notice after step 3.
- **PDF.** `page.request.get(href)` of `Open invoice`: `application/pdf`, starts `%PDF`.

## Gotchas

- Sender is `MAILER_SENDER`; recipients depend on Settings > Contact email (no notice mail without it).
- Only the contact mails, the confirmation and the withdrawal acknowledgement were observed; conflict alert, credit note and the PDF contents were not.
