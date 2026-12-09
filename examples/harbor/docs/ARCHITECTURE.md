# Architecture

**Project:** Harbor
**Status:** in use by the owner
**Last reviewed:** 2026-11-18

This describes Harbor as it actually runs.

---

## Overview

Harbor is one Next.js application (App Router) written in TypeScript. It stores its data in a SQLite file on disk and runs as a single Node process on a small VPS the owner controls. Invoice email goes out through the owner's existing SMTP mailbox. There is no separate API service and no background worker.

## Structure

- `app/` — pages: sign-in, the invoice list, the invoice editor, the client list
- `lib/db.ts` — opens SQLite with `better-sqlite3` and creates the tables on startup if they are missing
- `lib/money.ts` — integer cents and USD formatting
- `lib/invoices.ts` — status transitions (`draft` → `sent` → `paid`) and invoice numbers
- `lib/pdf.ts` — the PDF bytes for one invoice
- `lib/mail.ts` — sends that PDF through SMTP
- `data/` — the SQLite file, `data/harbor.sqlite`, created at runtime and gitignored
- `test/` — unit tests for money and for status transitions

Tables: `clients`, `invoices`, `line_items`. Amounts are integer cents. There is no `users` table and no `payments` table.

## Key decisions that shape this structure

See `docs/adr/DECISIONS.md`, and the full write-up in `docs/adr/0001-send-invoices-through-the-owners-mailbox.md`. The short version that the code has to respect: one process, one SQLite file, one owner password, USD cents, email through the owner's mailbox.

## External dependencies

- The owner's SMTP server. Environment variables: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`. The code uses `nodemailer`.
- `OWNER_PASSWORD`, compared at sign-in. The session is a cookie. There is no accounts database.

Harbor does not call a payment API, an auth vendor, or a hosted database.

## Testing approach

`npm test` runs `node --test` on `test/money.test.js` and `test/invoices.test.js`. Those cover totals in cents, USD formatting, and illegal status jumps (a paid invoice does not go back to draft).

Sending mail and rendering the PDF are not covered by an automated test. When SMTP settings change, the owner emails a test invoice to themselves before sending a real one.

## To be written

A route map is unnecessary at this size: every page is in `app/`, and the only write paths are the invoice editor and the two status actions. Add one if a second process ever appears.
