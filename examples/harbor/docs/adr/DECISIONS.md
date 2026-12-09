# Decision Log

Short entries live here. A decision with a real alternative someone will ask about later has its own file. Harbor has one of those: sending mail.

Supersede, don't rewrite.

---

### ADR-0002 — Amounts are integer cents, USD only

Status: Accepted · Date: 2026-08-02

**Context:** The first total used floating-point dollars, and a 10% line rounded wrong.
**Decision:** Store and add money as integer cents. Format USD at the edges. One currency.
**Consequences:** `lib/money.ts` is the only place that formats a total. A second currency would be a new decision, not a flag added in passing.

### ADR-0003 — SQLite file, one process

Status: Accepted · Date: 2026-08-02

**Context:** The owner is the only user, and the app is one Node process.
**Decision:** Keep the database in `data/harbor.sqlite` next to the app. Hosted Postgres was the alternative. It lost because nothing else connects, and a hosted database would be a second thing to operate for one writer.
**Consequences:** Backups are a copy of that file. A second app instance must not be pointed at it.

### ADR-0004 — One owner password, no user table

Status: Accepted · Date: 2026-08-03

**Context:** The only person who signs in is the owner.
**Decision:** Compare the password to `OWNER_PASSWORD`. No signup, no user rows, no password-reset flow.
**Consequences:** Losing the environment variable means the owner cannot sign in until it is set again. There is no account to recover.

### ADR-0005 — An invoice is paid in full, or it is not

Status: Accepted · Date: 2026-10-01

**Context:** A client once asked about paying half. It has not happened again.
**Decision:** `paid` means the owner saw the full amount arrive. Partial payments wait until a client actually pays in parts.
**Consequences:** There is no payments table. Marking paid is a timestamp, not a ledger.
