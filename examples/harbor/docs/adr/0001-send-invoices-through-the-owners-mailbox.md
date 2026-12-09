# ADR-0001: Send invoices through the owner's mailbox

**Status:** Accepted
**Date:** 2026-09-14

---

## Context

An invoice has to arrive as a PDF, from an address the client already recognizes. Harbor sends about twenty of these a month. The owner already has a mailbox. Verified against the code: `lib/mail.ts` is the only place that opens a network connection, and a failed send leaves the invoice a draft.

## Problem

How the PDF gets to the client. If this stays undecided, the next change will invent an email vendor or a login page to avoid sending mail at all.

## Decision

Send the PDF through the owner's existing mailbox over SMTP. Credentials live in environment variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`).

## Alternatives considered

**A transactional email vendor (the kind with an API key and a dashboard).** Rejected. It is a new account, a new secret, and a bill, for about twenty messages a month. The client would also see a from-address they do not recognize unless the domain was verified, which is more setup for the same mailbox problem.

**A client portal, so the client logs in and downloads the PDF.** Rejected. Harbor has one user, the owner. A portal adds accounts for clients, which `docs/PROJECT_CONTEXT.md` keeps out. The owner would still have to tell the client the invoice exists.

## Tradeoffs

Deliverability and uptime belong to the mailbox provider. Harbor does not get delivery dashboards, open tracking, or a retry queue. The owner notices a failure because the invoice is still a draft.

## Risks

The provider may treat the messages as bulk and refuse them. The volume is low. If sends start failing, that is the signal to reopen this, not a reason to add a queue now.

## Consequences

`lib/mail.ts` and `nodemailer` are the whole integration. No email API key. The from-address is the owner's.

## Future considerations

Revisit if the owner is sending for a second business, or if clients start saying the messages land in spam. Either one is a new entry. This file stays as the record of why the mailbox was enough.
