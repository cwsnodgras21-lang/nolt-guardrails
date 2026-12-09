'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const repo = path.resolve(__dirname, '..');
const bin = path.join(repo, 'bin', 'nolt-guardrails.js');
const { parseArgs, UsageError } = require('../lib/args');
const { fillContent, remainingTokens } = require('../lib/fill');
const { install } = require('../lib/install');
const { filesFor, resolveToolIds } = require('../lib/manifest');

const ANSWERS = {
  name: 'Harbor',
  what: 'Invoices for one freelance developer.',
  who: 'The owner, billing a handful of clients.',
  wont: 'No client portal and no card charging in the app.',
  stack: 'Next.js, TypeScript, and SQLite on one VPS.',
};

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'nolt-guardrails-'));
}

function run(args, cwd) {
  return spawnSync(process.execPath, [bin, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

describe('fillContent', () => {
  it('replaces known tokens and leaves unknown ones', () => {
    const filled = fillContent('{{PROJECT_NAME}} / {{WHAT_IT_IS}} / {{NOT_A_TOKEN}}', {
      name: 'Harbor',
      what: 'Invoices.',
    });
    assert.equal(filled, 'Harbor / Invoices. / {{NOT_A_TOKEN}}');
  });

  it('keeps a token when the answer is blank', () => {
    const filled = fillContent('{{WHO_ITS_FOR}}', { who: '   ' });
    assert.equal(filled, '{{WHO_ITS_FOR}}');
  });

  it('does not expand tokens that appear inside an answer', () => {
    const filled = fillContent('{{WHAT_IT_IS}}\n{{WHO_ITS_FOR}}', {
      what: 'See {{WHO_ITS_FOR}} later',
      who: 'The owner',
    });
    assert.equal(filled, 'See {{WHO_ITS_FOR}} later\nThe owner');
  });

  it('treats regex characters in answers as literal text', () => {
    const filled = fillContent('{{PROJECT_NAME}}', { name: 'Harbor (v1) $100 + [beta]' });
    assert.equal(filled, 'Harbor (v1) $100 + [beta]');
  });

  it('lists tokens still present', () => {
    assert.deepEqual(remainingTokens('{{STACK}} and {{STACK}} and done'), ['{{STACK}}']);
  });
});

describe('parseArgs', () => {
  it('reads the init flags', () => {
    const args = parseArgs([
      'init',
      '--yes',
      '--force',
      '--dry-run',
      '--name=Harbor',
      '--what',
      'Invoices.',
      '--who',
      'The owner',
      '--wont',
      'No portal',
      '--stack',
      'SQLite',
      '--tools',
      'claude,cursor',
      '--dest',
      'out',
    ]);
    assert.equal(args.command, 'init');
    assert.equal(args.yes, true);
    assert.equal(args.force, true);
    assert.equal(args.dryRun, true);
    assert.equal(args.name, 'Harbor');
    assert.equal(args.what, 'Invoices.');
    assert.equal(args.dest, 'out');
    assert.equal(args.tools, 'claude,cursor');
  });

  it('accepts tool aliases', () => {
    const args = parseArgs(['init', '--tools', 'github-copilot,openai-codex,gemini-cli,amazon-q']);
    assert.equal(args.tools, 'github-copilot,openai-codex,gemini-cli,amazon-q');
  });

  it('rejects an unknown tool', () => {
    assert.throws(() => parseArgs(['init', '--tools', 'claude,nope']), UsageError);
  });

  it('rejects an unknown command and a missing flag value', () => {
    assert.throws(() => parseArgs(['deploy']), UsageError);
    assert.throws(() => parseArgs(['init', '--name']), UsageError);
    assert.throws(() => parseArgs(['init', '--tools', '']), UsageError);
  });
});

describe('install', () => {
  it('copies the kit, fills the five answers, and leaves the source templates tokenized', async () => {
    const sourceBefore = fs.readFileSync(path.join(repo, 'docs/PROJECT_CONTEXT.md'), 'utf8');
    const dest = tempDir();
    try {
      const result = await install({
        dest,
        kitRoot: repo,
        reviewDate: '2026-12-09',
        answers: ANSWERS,
      });

      assert.equal(result.remainingTokens.length, 0);
      assert.ok(result.files.some((file) => file.path === 'AGENTS.md' && file.action === 'wrote'));
      assert.ok(fs.existsSync(path.join(dest, '.cursor/rules/project.mdc')));
      assert.ok(fs.existsSync(path.join(dest, '.windsurf/rules/project.md')));
      assert.ok(fs.existsSync(path.join(dest, '.devin/rules/project.md')));
      assert.ok(fs.existsSync(path.join(dest, '.github/copilot-instructions.md')));
      assert.ok(fs.existsSync(path.join(dest, '.amazonq/rules/project.md')));
      assert.equal(fs.readFileSync(path.join(dest, 'GEMINI.md'), 'utf8').trim(), '@./AGENTS.md');
      assert.match(fs.readFileSync(path.join(dest, '.aider.conf.yml'), 'utf8'), /^read: AGENTS\.md$/m);
      assert.match(fs.readFileSync(path.join(dest, '.windsurf/rules/project.md'), 'utf8'), /trigger: always_on/);
      assert.equal(fs.existsSync(path.join(dest, 'README.md')), false);
      assert.equal(fs.existsSync(path.join(dest, 'package.json')), false);
      assert.equal(fs.existsSync(path.join(dest, 'examples')), false);
      assert.equal(fs.existsSync(path.join(dest, 'LICENSE')), false);

      const context = fs.readFileSync(path.join(dest, 'docs/PROJECT_CONTEXT.md'), 'utf8');
      assert.match(context, /\*\*Project:\*\* Harbor/);
      assert.match(context, /Invoices for one freelance developer\./);
      assert.match(context, /The owner, billing a handful of clients\./);
      assert.match(context, /No client portal and no card charging in the app\./);
      assert.match(context, /\*\*Last reviewed:\*\* 2026-12-09/);
      assert.doesNotMatch(context, /\{\{PROJECT_NAME\}\}/);

      const architecture = fs.readFileSync(path.join(dest, 'docs/ARCHITECTURE.md'), 'utf8');
      assert.match(architecture, /Next\.js, TypeScript, and SQLite on one VPS\./);
      assert.match(architecture, /\*\*Project:\*\* Harbor/);

      assert.equal(fs.readFileSync(path.join(repo, 'docs/PROJECT_CONTEXT.md'), 'utf8'), sourceBefore);
      assert.match(sourceBefore, /\{\{PROJECT_NAME\}\}/);
    } finally {
      fs.rmSync(dest, { recursive: true, force: true });
    }
  });

  it('leaves unanswered tokens in place', async () => {
    const dest = tempDir();
    try {
      const result = await install({
        dest,
        kitRoot: repo,
        reviewDate: '2026-12-09',
        answers: { name: 'Harbor' },
      });
      assert.deepEqual(result.remainingTokens.sort(), [
        '{{STACK}}',
        '{{WHAT_IT_IS}}',
        '{{WHO_ITS_FOR}}',
        '{{WONT_DO}}',
      ]);
    } finally {
      fs.rmSync(dest, { recursive: true, force: true });
    }
  });

  it('does not overwrite an existing file unless force or ask says so', async () => {
    const dest = tempDir();
    const rules = path.join(dest, 'docs/RULES.md');
    try {
      fs.mkdirSync(path.dirname(rules), { recursive: true });
      fs.writeFileSync(rules, 'local rules\n');

      const skipped = await install({
        dest,
        kitRoot: repo,
        reviewDate: '2026-12-09',
        answers: ANSWERS,
      });
      const rulesResult = skipped.files.find((file) => file.path === 'docs/RULES.md');
      assert.equal(rulesResult.action, 'skipped');
      assert.equal(fs.readFileSync(rules, 'utf8'), 'local rules\n');

      let asked = null;
      const declined = await install({
        dest,
        kitRoot: repo,
        reviewDate: '2026-12-09',
        answers: ANSWERS,
        ask: async (rel) => {
          asked = rel;
          return false;
        },
      });
      assert.equal(asked, 'docs/RULES.md');
      assert.equal(
        declined.files.find((file) => file.path === 'docs/RULES.md').action,
        'skipped',
      );
      assert.equal(fs.readFileSync(rules, 'utf8'), 'local rules\n');

      const accepted = await install({
        dest,
        kitRoot: repo,
        reviewDate: '2026-12-09',
        answers: ANSWERS,
        ask: async () => true,
      });
      assert.equal(
        accepted.files.find((file) => file.path === 'docs/RULES.md').action,
        'wrote',
      );
      assert.match(fs.readFileSync(rules, 'utf8'), /Additive Change Gate/);

      fs.writeFileSync(rules, 'local rules again\n');
      const forced = await install({
        dest,
        kitRoot: repo,
        reviewDate: '2026-12-09',
        answers: ANSWERS,
        force: true,
        ask: async () => {
          throw new Error('force should not prompt');
        },
      });
      assert.equal(forced.files.find((file) => file.path === 'docs/RULES.md').action, 'wrote');
      assert.match(fs.readFileSync(rules, 'utf8'), /Additive Change Gate/);
    } finally {
      fs.rmSync(dest, { recursive: true, force: true });
    }
  });

  it('reports an identical file as unchanged', async () => {
    const dest = tempDir();
    try {
      await install({ dest, kitRoot: repo, reviewDate: '2026-12-09', answers: ANSWERS });
      const second = await install({ dest, kitRoot: repo, reviewDate: '2026-12-09', answers: ANSWERS });
      assert.ok(second.files.every((file) => file.action === 'unchanged'));
    } finally {
      fs.rmSync(dest, { recursive: true, force: true });
    }
  });

  it('limits pointer files with --tools and adds none for codex', async () => {
    const dest = tempDir();
    try {
      const result = await install({
        dest,
        kitRoot: repo,
        tools: 'codex,claude',
        reviewDate: '2026-12-09',
        answers: ANSWERS,
      });
      assert.deepEqual(result.toolIds, ['codex', 'claude']);
      assert.equal(fs.existsSync(path.join(dest, 'CLAUDE.md')), true);
      assert.equal(fs.existsSync(path.join(dest, 'AGENTS.md')), true);
      assert.equal(fs.existsSync(path.join(dest, '.cursor/rules/project.mdc')), false);
      assert.equal(fs.existsSync(path.join(dest, 'GEMINI.md')), false);
      assert.equal(fs.existsSync(path.join(dest, '.github/copilot-instructions.md')), false);
    } finally {
      fs.rmSync(dest, { recursive: true, force: true });
    }
  });

  it('writes nothing on a dry run', async () => {
    const root = tempDir();
    const dest = path.join(root, 'nested', 'proj');
    try {
      const result = await install({
        dest,
        kitRoot: repo,
        dryRun: true,
        reviewDate: '2026-12-09',
        answers: ANSWERS,
      });
      assert.equal(fs.existsSync(dest), false);
      assert.ok(result.files.every((file) => file.action === 'would-write'));
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('publishes every installed path and keeps examples out of the package', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8'));
    const installed = filesFor(resolveToolIds(null));
    for (const rel of installed) {
      assert.ok(pkg.files.includes(rel), `${rel} is missing from package.json files`);
    }
    const packed = pkg.files.join('\n');
    assert.equal(packed.includes('examples'), false);
    assert.equal(packed.includes('test'), false);
    assert.equal(packed.includes('demo'), false);
    assert.equal(packed.includes('docs/kit'), false);
  });
});

describe('cli', () => {
  it('shows help', () => {
    const result = run(['--help'], repo);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /--wont/);
    assert.match(result.stdout, /--tools/);
    assert.match(result.stdout, /windsurf/);
    assert.match(result.stdout, /codex/);
  });

  it('exits non-zero for an unknown tool', () => {
    const dest = tempDir();
    try {
      const result = run(['init', '--yes', '--dest', dest, '--tools', 'notepad'], repo);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /Unknown tool/);
      assert.equal(fs.existsSync(path.join(dest, 'AGENTS.md')), false);
    } finally {
      fs.rmSync(dest, { recursive: true, force: true });
    }
  });

  it('installs from flags without a TTY and skips a second run', () => {
    const dest = tempDir();
    try {
      const first = run(
        [
          'init',
          '--yes',
          '--dest',
          dest,
          '--name',
          'Harbor (v1) $100',
          '--what',
          'Invoices for one freelance developer.',
          '--who',
          'The owner',
          '--wont',
          'No client portal',
          '--stack',
          'Next.js and SQLite',
          '--tools',
          'cursor,copilot,gemini,aider',
        ],
        repo,
      );
      assert.equal(first.status, 0, first.stderr);
      assert.match(first.stdout, /wrote\s+AGENTS\.md/);
      assert.match(first.stdout, /OpenAI Codex, JetBrains Junie, and Cline read AGENTS\.md/);
      const context = fs.readFileSync(path.join(dest, 'docs/PROJECT_CONTEXT.md'), 'utf8');
      assert.match(context, /Harbor \(v1\) \$100/);
      assert.equal(fs.existsSync(path.join(dest, '.cursor/rules/project.mdc')), true);
      assert.equal(fs.existsSync(path.join(dest, '.github/copilot-instructions.md')), true);
      assert.equal(fs.existsSync(path.join(dest, 'CLAUDE.md')), false);

      const second = run(['init', '--yes', '--dest', dest, '--name', 'Other'], repo);
      assert.equal(second.status, 0, second.stderr);
      assert.match(second.stdout, /unchanged\s+AGENTS\.md/);
      assert.match(second.stdout, /skipped \(already exists\)\s+docs\/PROJECT_CONTEXT\.md/);
      assert.match(fs.readFileSync(path.join(dest, 'docs/PROJECT_CONTEXT.md'), 'utf8'), /Harbor \(v1\) \$100/);

      const forced = run(
        ['init', '--yes', '--force', '--dest', dest, '--name', 'Renamed'],
        repo,
      );
      assert.equal(forced.status, 0, forced.stderr);
      assert.match(fs.readFileSync(path.join(dest, 'docs/PROJECT_CONTEXT.md'), 'utf8'), /\*\*Project:\*\* Renamed/);
    } finally {
      fs.rmSync(dest, { recursive: true, force: true });
    }
  });

  it('dry-run writes nothing from the command', () => {
    const dest = tempDir();
    try {
      const result = run(['init', '--yes', '--dry-run', '--dest', dest, '--name', 'Harbor'], repo);
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stdout, /Dry run/);
      assert.equal(fs.readdirSync(dest).length, 0);
    } finally {
      fs.rmSync(dest, { recursive: true, force: true });
    }
  });
});
