#!/usr/bin/env node
'use strict';

const path = require('node:path');
const readline = require('node:readline/promises');
const { parseArgs, helpText, UsageError } = require('../lib/args');
const { install } = require('../lib/install');

const QUESTIONS = [
  ['name', 'Project name: '],
  ['what', 'What is it, in one or two sentences? '],
  ['who', 'Who is it for? '],
  ['wont', 'What will it not do? '],
  ['stack', 'Stack (language, framework, how it runs): '],
];

const ACTION_LABEL = {
  wrote: 'wrote',
  skipped: 'skipped (already exists)',
  unchanged: 'unchanged',
  'would-write': 'would write',
  'would-skip': 'would skip (already exists)',
  'would-leave': 'would leave unchanged',
};

function printResult(result, dryRun) {
  for (const file of result.files) {
    console.log(`${ACTION_LABEL[file.action]}  ${file.path}`);
  }
  const count = (action) => result.files.filter((file) => file.action === action).length;
  if (dryRun) {
    console.log(
      `Dry run. ${count('would-write')} would be written, ${count('would-skip')} would be skipped, ${count('would-leave')} already match.`,
    );
  } else {
    console.log(`${count('wrote')} written, ${count('skipped')} skipped, ${count('unchanged')} unchanged.`);
  }
  if (result.remainingTokens.length > 0) {
    console.log(`Still blank in the copied context docs: ${result.remainingTokens.join(', ')}`);
  }
  console.log('OpenAI Codex, JetBrains Junie, and Cline read AGENTS.md, so no extra file was added for them.');
  console.log('Next: finish any "[Replace this line.]" sections, then use the Starting a session prompt in PROMPTS.md.');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.command) {
    process.stdout.write(helpText());
    process.exit(args.help ? 0 : 1);
  }

  const dest = path.resolve(args.dest || process.cwd());
  const interactive = Boolean(process.stdin.isTTY) && !args.yes;
  const rl = interactive
    ? readline.createInterface({ input: process.stdin, output: process.stdout })
    : null;

  try {
    console.log(`Copying the guardrails kit into ${dest}`);
    console.log(
      args.force
        ? 'Existing files will be overwritten.'
        : 'Existing files are kept unless you confirm an overwrite.',
    );

    const blank = (key) => !args[key] || !String(args[key]).trim();
    if (rl) {
      for (const [key, label] of QUESTIONS) {
        if (!blank(key)) continue;
        const answer = (await rl.question(label)).trim();
        if (answer) args[key] = answer;
      }
    } else if (!process.stdin.isTTY && QUESTIONS.some(([key]) => blank(key))) {
      console.log('Non-interactive: pass --name, --what, --who, --wont, and --stack, or run in a terminal to be asked.');
    }

    const result = await install({
      dest,
      tools: args.tools,
      force: args.force,
      dryRun: args.dryRun,
      answers: {
        name: args.name,
        what: args.what,
        who: args.who,
        wont: args.wont,
        stack: args.stack,
      },
      ask:
        rl && !args.force
          ? async (rel) => {
              const answer = (await rl.question(`${rel} already exists. Overwrite? [y/N] `)).trim();
              return /^y(es)?$/i.test(answer);
            }
          : undefined,
    });

    printResult(result, args.dryRun);
  } finally {
    if (rl) rl.close();
  }
}

main().catch((err) => {
  if (err instanceof UsageError || (err && err.code === 'USAGE')) {
    console.error(err.message);
    process.exit(1);
  }
  console.error(err && err.message ? err.message : err);
  process.exit(1);
});
