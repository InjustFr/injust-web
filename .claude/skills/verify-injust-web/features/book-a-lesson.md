# Checkout and thank-you page

With Online checkout on, offers show "Book & pay" (lessons, production) or "Buy" (beats). The visitor gives an email, ticks the consents, pays on the fake Stripe page and lands on a confirmation page. The admin sees a paid order; the buyer gets a mail with the invoice and the terms.

## Sub-features

- `co-summary` kicker, title "Checkout", "Your order" summary (product, details, "Total", "All taxes included."), licence switcher for a beat, "What happens next" steps.
- `co-form` "Email" (on leaving an invalid address, or when the server refuses it, the error takes the hint's place) and "Before you order" consent boxes (lessons: terms, early-start, pro-rata; production similar; beats: terms, digital-waiver, licence), links to the terms and licence, "Order with obligation to pay" (disabled until all are ticked).
- `co-pay` fake Stripe page `/_fake-checkout/<session>`: "Pay" and "Cancel".
- `co-success` `/checkout/success?order=...`: "Thank you", "Order reference" `INJ-XXXXXX`, state message ("Payment confirmed..."), "Your downloads" (beats), "Refresh this page".
- `co-cancel` `/checkout/cancel?order=...`: "Payment cancelled", "Nothing was charged", "Back to the offer", "See all ...".
- `co-mail` confirmation mail "Injust: your order INJ-... is confirmed" with invoice and terms (and licence for beats) attached.
- `co-closed` checkout off or section off: the page is a 404 and offers show "Contact me".

## How to get to it (user POV)

- "Book & pay" on an offer (Lessons, Production) or "Buy" > licence on a beat; `/checkout/<lesson|production|beat>/<id>`.
- Requires: the section on, Online checkout on, legal identity complete (otherwise the switch cannot be turned on).

## Driving it with scripts/verify

Preconditions: sections and Online checkout on, identity filled (`examples/book-a-lesson.mjs` sets them through the admin API; the tour through the switches).

- **Form.** `#checkout-email`, `#consent-terms`, `#consent-early-start`, `#consent-pro-rata`; the submit button name `Order with obligation to pay` is disabled until all are checked.
- **Pay.** `Order with obligation to pay`, then button `Pay`; URL `/checkout/success?order=`; `.checkout-state` contains `Payment confirmed`; `.checkout-reference` matches `INJ-[0-9A-Z]{6}`.
- **Cancel.** link `Cancel` on the fake page: URL `/checkout/cancel`, text `Nothing was charged`.
- **Stored.** `scripts/verify sql "select reference, status, price_cents, email, invoice_number from sales_order"`: `paid`, 22500, `buyer@example.com`, `2026-0001` for the first lesson pack.
- **Mail.** one mail to the buyer with 2 attachments (lesson).
- **Admin.** `/admin/orders`: `tbody` with the reference, `Paid`, "Show details".

## Gotchas

- Proven by `examples/book-a-lesson.mjs` and the tour; `co-cancel` and production checkout were not driven.
- The fake Stripe invents the buyer (Test Buyer, Paris address) and signs the event through the real webhook; real Stripe is never reached.
- Checkout limit: 10 per 10 minutes per address.
- `PriceChanged`, `TermsChanged`: if the price or the terms version changed while the page was open, ordering is refused with a message (the price one gives the current price).
