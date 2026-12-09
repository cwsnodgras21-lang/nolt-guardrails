# Illustrative install of nolt-guardrails. Not a recording of an agent editing code.
# From the repo root, with VHS, ttyd, and ffmpeg installed:
#   vhs demo/install.tape
# Writes demo/install.gif next to this file.

Output demo/install.gif

Require node

Set Shell bash
Set FontSize 16
Set Width 1400
Set Height 860
Set Padding 20
Set TypingSpeed 8ms

Hide
Type "ROOT=$(pwd)" Enter
Type "rm -rf /tmp/nolt-demo && mkdir -p /tmp/nolt-demo && cd /tmp/nolt-demo && clear" Enter
Show

Type "ls -a" Enter
Sleep 1s

Type `node "$ROOT/bin/nolt-guardrails.js" init --yes --name Harbor --what 'Invoices for one freelance developer.' --who 'The owner, billing a handful of clients.' --wont 'No client portal and no card charging in the app.' --stack 'Next.js, TypeScript, and SQLite on one VPS.'` Enter
Sleep 2s

Type `grep -n -e Harbor -e 'Invoices for one' -e 'billing a handful' -e 'No client portal' -e 'SQLite on one VPS' docs/PROJECT_CONTEXT.md docs/ARCHITECTURE.md` Enter
Sleep 3s

Type "find . -type f | sort" Enter
Sleep 2s

Type `node "$ROOT/bin/nolt-guardrails.js" init --yes --name Other` Enter
Sleep 2s
