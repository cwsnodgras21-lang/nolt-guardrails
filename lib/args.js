'use strict';

const { UsageError } = require('./errors');
const { TOOLS, parseToolList, resolveToolIds } = require('./manifest');

function helpText() {
  const toolList = TOOLS.map((tool) => tool.id).join(', ');
  return `nolt-guardrails — install AI coding-agent guardrails into a project

Usage
  nolt-guardrails init [options]

Copies the kit into the destination and fills the project name, what it
is, who it is for, what it will not do, and the stack into
docs/PROJECT_CONTEXT.md and docs/ARCHITECTURE.md. Existing files stay
unless you confirm an overwrite, or pass --force.

Options
  --name <text>     Project name
  --what <text>     What the project is
  --who <text>      Who it is for
  --wont <text>     What it will not do
  --stack <text>    Language, framework, and how it runs
  --tools <list>    Tool pointers to install. Default: all.
                    ${toolList}
                    Aliases: github-copilot, openai-codex, gemini-cli, amazon-q
  --dest <dir>      Destination directory. Default: the current directory
  --yes, -y         Non-interactive. Do not prompt. Keep existing files.
  --force, -f       Overwrite existing files
  --dry-run         Print the plan and write nothing
  --help, -h        Show this help

Non-interactive example
  nolt-guardrails init --yes \\
    --name Harbor \\
    --what "Invoices for one freelance developer." \\
    --who "The owner, billing a handful of clients." \\
    --wont "No client portal and no card charging in the app." \\
    --stack "Next.js, TypeScript, and SQLite on one VPS."

From a checkout of this repo, before the package is published:
  node bin/nolt-guardrails.js init

OpenAI Codex reads AGENTS.md, so --tools codex adds no Codex-specific file.
JetBrains Junie and Cline read AGENTS.md as well.
`;
}

function parseArgs(argv) {
  const args = {
    help: false,
    command: null,
    yes: false,
    force: false,
    dryRun: false,
    dest: null,
    name: null,
    what: null,
    who: null,
    wont: null,
    stack: null,
    tools: null,
  };
  const positional = [];
  const input = argv || [];

  for (let i = 0; i < input.length; i += 1) {
    let token = input[i];
    let inline = null;
    if (token.startsWith('--') && token.includes('=')) {
      const eq = token.indexOf('=');
      inline = token.slice(eq + 1);
      token = token.slice(0, eq);
    }

    const take = () => {
      if (inline != null) return inline;
      i += 1;
      if (i >= input.length || input[i].startsWith('-')) {
        throw new UsageError(`Missing value for ${token}.`);
      }
      return input[i];
    };

    switch (token) {
      case '-h':
      case '--help':
        args.help = true;
        break;
      case '-y':
      case '--yes':
        args.yes = true;
        break;
      case '-f':
      case '--force':
        args.force = true;
        break;
      case '--dry-run':
        args.dryRun = true;
        break;
      case '--name':
        args.name = take();
        break;
      case '--what':
        args.what = take();
        break;
      case '--who':
        args.who = take();
        break;
      case '--wont':
        args.wont = take();
        break;
      case '--stack':
        args.stack = take();
        break;
      case '--tools':
        args.tools = take();
        break;
      case '--dest':
        args.dest = take();
        break;
      default:
        if (token.startsWith('-')) throw new UsageError(`Unknown option: ${token}.`);
        positional.push(token);
    }
  }

  if (positional.length > 1) {
    throw new UsageError(`Unexpected argument: ${positional.slice(1).join(' ')}.`);
  }
  args.command = positional[0] || null;
  if (args.command && args.command !== 'init') {
    throw new UsageError(`Unknown command: ${args.command}.`);
  }
  if (args.tools != null && !args.help) {
    resolveToolIds(parseToolList(args.tools));
  }
  return args;
}

module.exports = { helpText, parseArgs, UsageError };
