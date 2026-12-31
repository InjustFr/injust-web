# Admin Orders: revenue, orders, refunds, documents

`/admin/orders`: online payments, newest first, with the revenue book, invoices, licences and refunds.

## Sub-features

- `ord-export` "Export revenue book (CSV)".
- `ord-filters` "Year" and "Status" filters; the list and the revenue change together, and a choice that fails to load puts both fields back to what is on screen with an error toast.
- `ord-totals` "Revenue {year}" table by country and product type, then the EU threshold bars ("Digital sales to EU consumers outside France", "Online lessons to EU consumers outside France").
- `ord-table` columns Reference, Paid on, Product, Customer, Country, Amount, Status chip (Paid, Withdrawn, Refunded...).
- `ord-detail` chevron "Show details": exclusive conflict alert, Licence, Download links, Customer (email, address, company, VAT ID, card country, lesson format in words), Consents, Invoice, Withdrawal, Credit notes.
- `ord-resend` "Resend confirmation" (paid orders) and "Resend acknowledgement" (after a withdrawal).
- `ord-docs` "Open invoice", "Licence PDF", "Credit note ...".
- `ord-refund` "Refund" opens "Refund this order": "Pro-rata helper", "Amount (EUR)", "Reason".

## How to get to it (user POV)

- Top tab Orders; the chevron on a row; the dashboard and Messages do not link here.
- Orders exist only after a payment (the fake Stripe in this stack).

## Driving it with scripts/verify

Preconditions: a paid order (book a lesson first).

- **Table.** `tbody` filtered by the reference: contains `Paid`; `Show details` button reveals text `Consents`, `Invoice 2026-0001`, `Withdrawal`, `Credit notes`.
- **Documents.** link `Open invoice` href returns 200 `application/pdf` starting `%PDF`.
- **Resend.** button `Resend confirmation` (before a withdrawal) or `Resend acknowledgement` (after); a new mail in Mailpit.
- **Refund.** button `Refund` opens the dialog (tour screenshot `39-refund-dialog`).
- **Export.** link or button `Export revenue book (CSV)`; `GET /api/admin/orders/export` answers CSV.
- **Stored.** `scripts/verify sql "select reference, status, price_cents, refunded_cents, invoice_number from sales_order"`.

## Gotchas

- The tour opens the detail of a withdrawn order and the refund dialog; filters, export, resend, credit notes and completing a refund were not driven (the spec `checkout.spec.js` refunds and downloads the credit note).
- A refund only asks Stripe; the order changes when the webhook arrives (the fake Stripe sends it).
- Stripe is the fake in this stack; no refund reaches a real account.
