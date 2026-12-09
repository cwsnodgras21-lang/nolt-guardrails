---
name: Change request
about: Propose a new feature or change — before anyone builds it
title: "Let a client pay from the invoice email"
labels: []
---

## Desired outcome

A client who received the invoice PDF can pay it without emailing the owner to ask how. The owner can still see, on the invoice, whether they have marked it paid.

The owner mentioned Stripe while describing this. That is one implementation, not the outcome.

## Current workaround

The PDF's note contains the bank details, typed again on each invoice. Some clients reply to the email to ask for them anyway. The owner marks the invoice paid by hand after the transfer arrives.

## Does something already cover this?

`docs/PROJECT_CONTEXT.md` says Harbor has no client accounts and does not charge a card. `docs/ARCHITECTURE.md` lists SMTP as the only external service. Nothing in the app takes a payment today.

A client portal, a Checkout session, and a webhook would each add a thing the project has already said it does not do. The gap is narrower than that: the PDF has no place to put a link the owner already knows how to create.

## Smallest version that would work

An optional payment URL on the invoice. The owner pastes a link they created at their bank or in Stripe's dashboard. The PDF renderer prints it. No SDK, no webhook, no new account type, no change to "mark paid" — the owner still does that when the money arrives.

If the field is empty, the PDF looks as it does today.

## What this makes unnecessary

Nothing already built comes out. What this avoids building is a payments integration and a login for clients. That is the point of the small version. A larger one can wait until clients are actually failing to pay from the link.
