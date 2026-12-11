# Admin Messages

`/admin/messages`: what visitors wrote through the contact form.

## Sub-features

- `msg-toggle` checkbox "Show handled messages"; day headings.
- `msg-card` a message: name, email (reply link), topic tag, offer tag, body.
- `msg-handled` check button "Mark as handled" / "Reopen".
- `msg-delete` bin with confirm.
- `msg-badge` red count on the Messages tab and the dashboard block.

## How to get to it (user POV)

- Top tab Messages; the dashboard "Open messages" block and "All messages".

## Driving it with scripts/verify

Preconditions: baseline (2 unhandled messages: Alex Example, Camille Exemple).

- **List.** `.message` cards; `.message--handled` for handled ones after ticking the checkbox.
- **Handle.** `.message` with the name > button `Mark as handled`: the card leaves the list; with the checkbox on, `.message--handled` shows it.
- **Stored.** `scripts/verify sql "select name, topic, handled_at from contact_message"`.

## Gotchas

- The tour opens the list and the handled checkbox; mark as handled, reopen and delete were not driven (`e2e/tests/contact.spec.js` does mark handled).
