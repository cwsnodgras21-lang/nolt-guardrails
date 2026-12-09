# ADR-0001: Installer layout and tool pointers

**Status:** Accepted
**Date:** 2026-12-09

This decision is about this repository, the guardrails kit. The installer does not copy `docs/kit/` into a buyer's project. Decisions about a buyer's project belong in the template at `docs/adr/DECISIONS.md`.

`docs/PROJECT_CONTEXT.md` and `docs/ARCHITECTURE.md` in this repo stay templates, with `{{TOKENS}}` where the installer fills answers. Filling them with a description of nolt-guardrails would copy that description into every project.

---

## Context

The kit was a set of Markdown files to copy by hand, with pointer files for Claude Code and Cursor. Selling it needs a one-command install, pointers for the other tools people actually run, and a filled example of what good answers look like. Checked the tool docs on 2026-12-09; the README table records the URLs.

## Problem

Buyers have to get the files into a repo without clobbering work they already have, and each coding tool looks in a different place. A second copy of the templates, or a pointer file a tool does not read, would split the source of truth the kit exists to protect.

## Decision

The npm package is this repo. `package.json` `files` lists the CLI and the kit files. The CLI reads those files from the package root and writes them into the destination. There is no vendored copy under a `cli/` directory.

Five answers (name, what it is, who it is for, what it will not do, stack) replace `{{TOKENS}}` in the copied `docs/PROJECT_CONTEXT.md` and `docs/ARCHITECTURE.md`. The date of the install replaces `{{REVIEW_DATE}}`. Other sections stay as `[Replace this line.]`. Blank answers leave the token in place. The CLI does not invent project context.

Existing destination files are kept unless the person confirms an overwrite or passes `--force`. A non-interactive run (`--yes`, or no terminal) skips conflicts.

A pointer file is added only where that tool's docs name a project file other than `AGENTS.md`:

- Claude Code: `CLAUDE.md` with `@AGENTS.md`, because when both files exist Claude reads `CLAUDE.md` and follows the import
- Cursor: `.cursor/rules/project.mdc` with `alwaysApply: true`
- Windsurf: `.windsurf/rules/project.md` with `trigger: always_on` (still loaded)
- Devin Desktop and Devin CLI: `.devin/rules/project.md` with the same frontmatter (the preferred path on the current Windsurf docs)
- GitHub Copilot: `.github/copilot-instructions.md`
- Gemini CLI: `GEMINI.md` with the documented `@./AGENTS.md` import
- Aider: `.aider.conf.yml` with `read: AGENTS.md`
- Amazon Q Developer: `.amazonq/rules/project.md`

OpenAI Codex, JetBrains Junie, and Cline read root `AGENTS.md`. They get no extra file. `--tools codex` is valid and installs the shared kit only.

## Alternatives considered

**A nested package that vendors its own copy of the Markdown.** Rejected. Two copies of `AGENTS.md` would drift, which is the failure this kit is for.

**Appending the interview answers under the instructions.** Rejected. The placeholder lines would still look empty, and the answer would have no stable place.

**A Codex-specific file.** Rejected. Codex's documented project file is `AGENTS.md`. A file it does not read would look like support and do nothing.

**`.junie/AGENTS.md` as a one-line pointer.** Rejected. Junie uses that file instead of the root `AGENTS.md`, so a pointer would hide the real instructions.

**Installing only Claude and Cursor by default.** Rejected. The kit's claim is that it works with the tools people already use. `--tools` is there for a quieter tree. The extra files are short pointers, not copies of the rules.

## Tradeoffs

Installing every pointer means some tools (Devin in particular) also see the other tools' pointer files. Each one is a few lines pointing at `AGENTS.md`. A person who wants a smaller set passes `--tools`.

The templates in this repo look unfinished, on purpose. Maintainers edit the tokens, not a filled description of the kit.

## Risks

A vendor moves a file and the pointer sits where nothing reads it. The README table is the checklist to re-verify. The date on that table is the last time the links were opened.

`nolt-guardrails` may be taken on npm. Publishing is a separate step and has not been done.

## Consequences

`node bin/nolt-guardrails.js init` works from a checkout. After publish, `npx nolt-guardrails init` is the same CLI. Examples, tests, the demo tape, and this file are not part of an install and not part of the published tarball.

## Future considerations

Re-open this if a tool's docs change the path or the format, or if Junie stops treating `.junie/AGENTS.md` as exclusive. Add a pointer then, still pointing at `AGENTS.md`, not a copy of it.
