# Harbor — a filled-in example

Harbor is a made-up invoicing app for one freelance developer. The files here are what `docs/PROJECT_CONTEXT.md`, `docs/ARCHITECTURE.md`, and the decision log look like after a person has filled them in properly.

There is no application code in this folder. The installer does not copy `examples/`.

The installer itself only fills five answers: the name, what it is, who it is for, what it will not do, and the stack. It leaves the other sections as `[Replace this line.]`. Harbor shows those five plus the rest, written the way an agent can use them: specific, current, and bounded.

Read in this order:

1. `docs/PROJECT_CONTEXT.md` — what Harbor is, who uses it, and what it stays out of
2. `docs/ARCHITECTURE.md` — what is actually built
3. `docs/adr/DECISIONS.md` — the short log
4. `docs/adr/0001-send-invoices-through-the-owners-mailbox.md` — one decision that had a real alternative
5. `sample-change-request.md` — a change written on the issue template, before anyone builds it

`examples/before-after.md` uses this same project to show an agent session drifting without the kit, and the same request staying on track with these files. That scene is illustrative. It is not a transcript.
