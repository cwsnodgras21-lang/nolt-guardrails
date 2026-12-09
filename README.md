# Agent Guardrails

Lightweight project governance for Claude Code, Cursor, and other AI coding agents.

This isn't a code template. It's a lightweight set of guardrails for building software with an AI coding agent so the agent has context to work from, checks before changing something, preserves why decisions were made, and doesn't quietly expand what you asked for.

Drop it into a new or existing project. No application code, framework, or dependencies. The files it installs depend on nothing. The installer that copies them needs Node.js 18 or newer.

## Why this exists

AI coding agents are fast and capable, but left to guess, they forget why the project exists between sessions, propose changes nobody asked for, lose the reasoning behind decisions that were already made, and let the architecture drift in directions no one actually decided on.

This kit is the minimum structure I've found useful for preventing that. Nothing more.

## What's in here

| File | Job |
| --- | --- |
| `AGENTS.md` | The shared operating rules. One source of truth for every tool below |
| `CLAUDE.md` | Points Claude Code at `AGENTS.md` |
| `.cursor/rules/project.mdc` | Points Cursor at `AGENTS.md` |
| `.windsurf/rules/project.md` | Points Windsurf at `AGENTS.md` |
| `.devin/rules/project.md` | Points Devin Desktop and Devin CLI at `AGENTS.md` |
| `.github/copilot-instructions.md` | Points GitHub Copilot at `AGENTS.md` |
| `GEMINI.md` | Points Gemini CLI at `AGENTS.md` |
| `.aider.conf.yml` | Tells Aider to load `AGENTS.md` |
| `.amazonq/rules/project.md` | Points Amazon Q Developer at `AGENTS.md` |
| `docs/PROJECT_CONTEXT.md` | What you're building, for whom, and what it deliberately won't do |
| `docs/ARCHITECTURE.md` | How it's actually built today: current state, not the plan |
| `docs/RULES.md` | The guardrails: how to tell a needed change from scope creep before building it |
| `docs/adr/DECISIONS.md` | The running log of what was decided and why |
| `docs/adr/0000-template.md` | Template for a decision big enough to need more than one line |
| `.github/PULL_REQUEST_TEMPLATE.md` | Checklist that fires every time a PR opens |
| `.github/ISSUE_TEMPLATE/change_request.md` | Form for proposing a change that forces the "is this actually needed?" question up front |
| `PROMPTS.md` | Ready-to-paste prompts that make the agent actually use everything above |

Each type of project knowledge has one source of truth. The tool files point at `AGENTS.md` rather than keeping their own copy of the rules. `AGENTS.md` points at `docs/RULES.md`, the context, and the architecture.

OpenAI Codex, JetBrains Junie, and Cline read `AGENTS.md` itself, so there is no extra file for them. A `.junie/AGENTS.md` would be used *instead of* the root file, which would hide the real instructions, so the kit does not add one.

The installer does not copy this README, the license, `examples/`, `demo/`, or `docs/kit/`.

## Quick start

### Installer

From a checkout of this repo, or from the unzipped download:

```bash
node bin/nolt-guardrails.js init
```

After the package is on npm (it is not published yet):

```bash
npx nolt-guardrails init
```

In a terminal it asks five things: the project name, what it is, who it is for, what it will not do, and the stack. It writes those into `docs/PROJECT_CONTEXT.md` and `docs/ARCHITECTURE.md`. The other sections stay as `[Replace this line.]` for you to finish. Existing files are left alone unless you confirm an overwrite.

Non-interactive, and only the tool files you want:

```bash
node bin/nolt-guardrails.js init --yes \
  --name Harbor \
  --what "Invoices for one freelance developer." \
  --who "The owner, billing a handful of clients." \
  --wont "No client portal and no card charging in the app." \
  --stack "Next.js, TypeScript, and SQLite on one VPS." \
  --tools claude,cursor,copilot
```

`--yes` skips the questions and keeps existing files. `--force` overwrites them. `--dry-run` prints the plan and writes nothing. `--dest <dir>` chooses the directory. `--tools` takes a comma-separated list, or `all`. Names: `claude`, `cursor`, `windsurf`, `devin`, `copilot`, `gemini`, `aider`, `amazonq`, `codex`. Aliases: `github-copilot`, `openai-codex`, `gemini-cli`, `amazon-q`. `codex` adds no extra file.

A scripted recording of that install is `demo/install.tape`, rendered as `demo/install.gif` in this repo. How to re-record it is in `demo/README.md`. The GIF is not part of the npm package.

![nolt-guardrails init filling Harbor's name and description, then leaving existing files in place](demo/install.gif)

### By hand

If you don't want Node, copy the files in the table into your project's root. Replace the `{{TOKENS}}` in `docs/PROJECT_CONTEXT.md` and `docs/ARCHITECTURE.md`, and the `[Replace this line.]` sections. Skip any tool file you don't use.

### Then

Open the project in the tool you use. Give the agent the **"Starting a session"** prompt from `PROMPTS.md` as your first message.

## Supported tools

Checked against each project's own docs on **2026-12-09**. Re-check the link before you trust a path that looks like it moved.

| Tool | File the installer adds | Documentation |
| --- | --- | --- |
| Claude Code | `CLAUDE.md`, containing `@AGENTS.md` | [Memory](https://code.claude.com/docs/en/memory) |
| Cursor | `.cursor/rules/project.mdc` (`alwaysApply: true`) | [Rules](https://cursor.com/docs/rules) |
| Windsurf | `.windsurf/rules/project.md` (`trigger: always_on`) | [Memories and rules](https://docs.windsurf.com/windsurf/cascade/memories) |
| Devin Desktop and Devin CLI | `.devin/rules/project.md` (`trigger: always_on`) | [Rules and AGENTS.md](https://docs.devin.ai/cli/extensibility/rules) |
| GitHub Copilot | `.github/copilot-instructions.md` | [Repository custom instructions](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions) |
| Gemini CLI | `GEMINI.md`, containing `@./AGENTS.md` | [GEMINI.md](https://geminicli.com/docs/cli/gemini-md/) |
| Aider | `.aider.conf.yml` with `read: AGENTS.md` | [Conventions](https://aider.chat/docs/usage/conventions.html) |
| Amazon Q Developer | `.amazonq/rules/project.md` | [Project rules](https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/context-project-rules.html) |
| OpenAI Codex | None. Codex reads `AGENTS.md` | [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) |
| JetBrains Junie | None. Junie reads root `AGENTS.md` | [Guidelines](https://junie.jetbrains.com/docs/guidelines-and-memory.html) |
| Cline | None. Cline reads `AGENTS.md` | [Rules](https://docs.cline.bot/customization/cline-rules) |

Notes from that check:

- Claude Code, when both files exist, reads `CLAUDE.md` and follows the `@AGENTS.md` import. The one-line file stays for that reason. The docs also say to keep the import.
- Cursor's rules page documents `.cursor/rules/*.mdc` for project rules and `AGENTS.md` as the plain-markdown file. The kit installs both. It does not add a second copy of the rules for the terminal UI, because that surface reads `AGENTS.md`.
- Windsurf's English rules page now describes Devin Desktop. `.devin/rules/*.md` is the preferred location. `.windsurf/rules/*.md` still loads, with the same `trigger` frontmatter. The kit installs both pointers. Devin also reads `AGENTS.md` directly.
- Copilot Chat uses `.github/copilot-instructions.md`. Copilot cloud agent and code review also read `AGENTS.md`. The pointer covers the surfaces that want the `.github` file.
- Gemini CLI imports other Markdown with `@./path`. `GEMINI.md` is that import, the same job as Claude's `@AGENTS.md`.
- Aider does not auto-read a conventions file. The documented way to always load one is `read:` in `.aider.conf.yml`.
- Junie's discovery order uses `.junie/AGENTS.md` exclusively when that file exists, and otherwise uses the root `AGENTS.md`. Adding a pointer at the first path would hide the real instructions.

## Worked example

`examples/harbor/` is a fictional invoicing app for one freelancer, with the context, the architecture, a few decisions, one full ADR, and a change request filled in. Start at `examples/harbor/README.md`.

`examples/before-after.md` is the same project and the same request, twice: once with none of the kit, once with Harbor's files. It is labeled as an illustrative scenario, not a recorded session.

## What you're actually getting

The files are Markdown. The value is the structure connecting them:

- what context an AI agent gets before it starts instead of guessing
- what it checks before changing anything instead of proposing blind
- how a decision gets preserved once instead of re-litigated every session
- how a requested change gets separated from an unrequested one before either gets built
- how "what's actually built" stays distinguishable from "what's planned," so the agent stops confusing the two
- how a human stays in the loop on anything that matters without creating a process for everything

Any of these files individually could be drafted by asking an AI assistant for one.

What that doesn't give you is the connective tissue: each file knowing what the others are for, one place for each kind of project truth, and prompts that actually get the guardrails applied instead of read once and forgotten.

## What this is not

This doesn't generate an application, choose your stack, or replace engineering judgment. It doesn't try to make an AI agent autonomous.

It gives the agent better context and boundaries, keeps important decisions from disappearing between sessions, and makes changes easier for a human to review.

## Works everywhere

No framework. No dependencies inside the project you install into. No account. No service to configure.

The project-specific details live in `PROJECT_CONTEXT.md` and `ARCHITECTURE.md`, which you fill in. Nothing here assumes a particular language, framework, database, hosting provider, or application architecture.

Use it with a new project or drop it into something that already exists.

## Publishing to npm

Not published. The package name in `package.json` is `nolt-guardrails`. Check that the name is free before you publish, and bump `version` when you do.

From this repo, with an npm account that can publish the name:

```bash
npm test
npm pack --dry-run
npm publish --access public
```

`files` in `package.json` is the tarball: the CLI and the kit files. Tests, `examples/`, `demo/`, and `docs/kit/` stay out. After publish, `npx nolt-guardrails init --help` from a scratch directory is the smoke check.

The layout choice, and why some tools have no pointer file, is `docs/kit/0001-installer-and-tool-pointers.md`. That file is for maintaining this kit. The installer does not copy it.

The context and architecture templates in this repo stay full of `{{TOKENS}}` on purpose. Filling them with a description of the kit would install that description into every project.
