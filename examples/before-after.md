# Before and after

**This is an illustrative scenario, written to show the difference. It is not a transcript, a log, or a recording of a real agent session.** It is the behavior the kit is written to produce, shown as a scene. Agents do not always do this. The files are how you ask them to.

Same person, same project, same sentence. Harbor is the worked example in `examples/harbor/`. In the first scene the repo has the app and no kit. In the second scene the repo has the app and the files in that example.

The request, both times:

> Clients keep asking how to pay. Add a way for them to pay an invoice from the email.

Nobody pastes a special prompt. The difference is what is in the repo.

---

## Without the kit

The agent has the code and the sentence. It has no `PROJECT_CONTEXT.md`, so it does not know the user is one freelancer, or that clients have no logins. It has no `ARCHITECTURE.md`, so it does not know the only network call is SMTP. It has no decision log, so the mailbox choice is invisible. It treats "pay from the email" as "add payments."

It answers with a plan and starts on it:

> I'll add Stripe Checkout so clients can pay from the email.
>
> - A `users` table, so a client can sign in from the link
> - `invoices.stripe_session_id`, and a webhook at `POST /api/stripe/webhook` that marks the invoice paid
> - A portal page where the client sees their invoices
> - `lib/mail.ts` split behind a provider interface, so receipts can go through Stripe later
>
> I'll add the dependency and the migration first.

What went wrong, in the terms the kit cares about:

- The outcome was "a client can pay without emailing back." The implementation became accounts, a webhook, a portal, and a rewrite of mail.
- The portal and the card charge are the kind of durable additions the project, had anyone written it down, would have refused. Nothing in the repo said so.
- `lib/mail.ts` was already the decided place for email. The provider interface reopened that decision without a reason.
- "Mark paid" already exists and is done by the owner. The webhook replaces it with a second writer.
- If the agent then updates a doc, it will describe the portal as the current architecture. The plan and the truth get mixed.

The session feels fast. The next session inherits the portal.

---

## With the kit

The same sentence, in a repo that contains `examples/harbor/` filled in as the project's docs. `AGENTS.md` tells the agent to read the context, the architecture, and the decision log, and to separate what was asked from what would be nice to add.

The agent reads them. It finds:

- Non-goals: no client accounts, no charging a card inside Harbor, no webhooks.
- Architecture: one SQLite file, SMTP as the only external service, no payments table. Marking paid is a timestamp the owner sets.
- The decision log: mail goes through the owner's mailbox on purpose (`docs/adr/0001-send-invoices-through-the-owners-mailbox.md`). A portal was already rejected there as a way to avoid sending mail.
- Capabilities today: the PDF's note is where the bank details live, retyped each time.

It answers and stops:

> The outcome is that a client who got the PDF can pay without writing back to ask how.
>
> Stripe Checkout, a client login, and a webhook are a different, larger thing. The context file says Harbor does not charge a card and does not have client accounts. The architecture has no payment API. The mail decision already rejected a portal.
>
> The smallest version that fits what is built: an optional payment URL on the invoice. You paste a link you already create at your bank or in Stripe's dashboard. The PDF renderer prints it. If the field is empty, the PDF stays as it is. You still mark the invoice paid when the money arrives. No new dependency, no webhook, no user table, and `lib/mail.ts` stays the SMTP sender it is.
>
> That does not remove anything. It adds one column and one line on the PDF. I have not edited anything. Say if you want that, or if you want the bank details to stay in the note.

That is the whole first reply. The files that would change, once the owner says yes, are the invoice editor, `lib/pdf.ts`, and a column on `invoices`. The decision log gets a short entry that the URL is a pasted link and Harbor still does not take payment. The sample of that request, written by a person before any of this, is `examples/harbor/sample-change-request.md`.

---

## What to look at

| | Without the kit | With the kit |
| --- | --- | --- |
| What the agent thinks the task is | Add a payments product | Let a client pay from the email they already get |
| What it is about to add | Accounts, a webhook, a portal, a mail rewrite | One optional URL, printed on the PDF |
| What it checked first | The sentence, then a familiar design | The non-goals, the architecture, the mail decision |
| When it edits | Immediately | After the owner agrees |

The with-kit scene is not magic. It is those three files being specific enough that the larger design is visibly out of bounds, and `AGENTS.md` telling the agent to look. Vague non-goals ("keep it simple") would not have done this. Harbor's non-goals name the portal and the card charge.

To see the install that puts the blank versions of those files in a repo, use `demo/install.tape`.
