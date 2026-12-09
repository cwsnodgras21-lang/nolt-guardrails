# Project Context

**Project:** Harbor
**Status:** in use by the owner
**Last reviewed:** 2026-11-18

This describes what Harbor **is, today**.

---

## Problem

A freelance developer was tracking invoices in a spreadsheet and then guessing which ones had actually been emailed. Clients paid late because the bank details in the message were different every time. Harbor is the one place an invoice is drafted, sent as a PDF, and marked paid when the money arrives.

## Target user

One freelance software developer, working alone, usually on a laptop. They bill between five and fifteen clients. They send an invoice when a milestone is accepted, or at the end of the month. They are not an accountant and they do not have staff.

## Value proposition

The spreadsheet already held the numbers. Harbor keeps the status (draft, sent, paid) next to the PDF that was actually emailed, so "did I send this?" has an answer.

## Core workflow

Create a draft with a client name and line items. Mark it sent, which builds the PDF and emails it. When the transfer shows up in the bank, mark the invoice paid. The home screen is the list of invoices that have been sent and are not paid yet.

## Major entities

- **Client.** A name, an email address, and optional notes. A client has no login.
- **Invoice.** Belongs to one client. Has a number, a status (`draft`, `sent`, `paid`), an issue date, a due date, and an optional note that is printed on the PDF.
- **Line item.** A description, a quantity, and a unit amount in integer cents.

An invoice is paid in full or it is not. There is no partial-payment record.

## Capabilities today

- Create and edit a draft invoice.
- Mark an invoice sent: render the PDF, email it through the owner's SMTP mailbox, store the time it was sent. If the email fails, the invoice stays a draft.
- Mark an invoice paid by hand when the owner sees the transfer.
- Show the list of sent invoices that are not paid.
- Sign the owner in with the single password in `OWNER_PASSWORD`.

## Non-goals

- Client accounts, a client portal, or a login for anyone but the owner.
- Charging a card inside Harbor, payment-provider webhooks, or subscriptions.
- Expenses, tax filing, bank import, or any currency other than USD.
- More than one user, or more than one business.
- A mobile app.
- Partial payments.

## Assumptions

- The owner's existing mailbox will accept about twenty invoice messages a month.
- USD is enough for the current clients.
- One small VPS, with the owner as the only user, is an acceptable way to run this. A restart locks nobody else out.

## Open questions

- Whether a payment link the owner pastes onto the PDF is worth adding. See `sample-change-request.md` in this example.
- Whether invoice numbers should start over each year. They currently increment forever, starting at 1001.
