# Withdrawal (right of withdrawal)

`/withdrawal`, linked from every footer: a customer withdraws from a lessons or production contract within 14 days (beats waive the right) in three steps.

## Sub-features

- `wd-rules` title "Withdrawal", kicker "Right of withdrawal", "The rules" list.
- `wd-step1` form: Order reference, Email, Name, Reason, "Continue".
- `wd-step2` "Check before you confirm": order summary, "When you confirm" list, "Confirm my withdrawal", "Edit the details".
- `wd-step3` "Withdrawal received".
- `wd-fallback` text with the contact email when JavaScript is off.
- `wd-mails` acknowledgement to the buyer and notice to the artist.

## How to get to it (user POV)

- Footer "Withdraw from a contract here" on every public page; `/withdrawal`, `/fr/withdrawal`.
- Works for a paid order found by reference AND email, within the period; otherwise the form says why.

## Driving it with scripts/verify

Preconditions: a paid lesson order (book one first).

- **Step 1.** labels `Order reference`, `Email`, `Name`; button `Continue`.
- **Step 2.** button `Confirm my withdrawal` visible with the order summary.
- **Step 3.** text `Withdrawal received`; an acknowledgement mail to the buyer.
- **Stored and admin.** `select reference, status, withdrawn_at from sales_order`; `/admin/orders` row status `Withdrawn`, detail "Withdrawal" with `Resend acknowledgement`.

## Gotchas

- Proven in the tour end to end. Refused cases (period over, beat order, wrong email) were not driven.
- After a withdrawal the admin offers a pro-rata refund (see admin-orders); the credit note mail is sent once Stripe confirms the refund.
