'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { FILLABLE_FILES, filesFor, parseToolList, resolveToolIds } = require('./manifest');
const { fillContent, remainingTokens } = require('./fill');

function defaultKitRoot() {
  return path.resolve(__dirname, '..');
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function resolveWithin(root, rel) {
  const target = path.resolve(root, ...String(rel).split('/'));
  const relative = path.relative(path.resolve(root), target);
  if (relative === '' || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`Refusing to write outside destination: ${rel}`);
  }
  return target;
}

function readKitFile(kitRoot, rel) {
  const target = resolveWithin(kitRoot, rel);
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    throw new Error(`Kit file is missing: ${rel}`);
  }
  return fs.readFileSync(target, 'utf8');
}

async function install(options) {
  const settings = options || {};
  const dest = path.resolve(settings.dest || process.cwd());
  const kitRoot = path.resolve(settings.kitRoot || defaultKitRoot());
  const force = Boolean(settings.force);
  const dryRun = Boolean(settings.dryRun);
  const toolIds = resolveToolIds(parseToolList(settings.tools));
  const provided = settings.answers || {};
  const answers = {
    name: provided.name,
    what: provided.what,
    who: provided.who,
    wont: provided.wont,
    stack: provided.stack,
    reviewDate: settings.reviewDate || provided.reviewDate || isoDate(settings.now || new Date()),
  };

  if (fs.existsSync(dest) && !fs.statSync(dest).isDirectory()) {
    throw new Error(`Destination is not a directory: ${dest}`);
  }
  if (!dryRun) fs.mkdirSync(dest, { recursive: true });

  const files = [];
  const tokenHits = [];

  for (const rel of filesFor(toolIds)) {
    let content = readKitFile(kitRoot, rel);
    if (FILLABLE_FILES.has(rel)) content = fillContent(content, answers);

    const target = resolveWithin(dest, rel);
    const exists = fs.existsSync(target);
    if (exists && !fs.statSync(target).isFile()) {
      throw new Error(`Destination path exists and is not a file: ${rel}`);
    }
    const existing = exists ? fs.readFileSync(target, 'utf8') : null;

    let action;
    if (existing == null) {
      action = dryRun ? 'would-write' : 'wrote';
      if (!dryRun) {
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, content);
      }
    } else if (existing === content) {
      action = dryRun ? 'would-leave' : 'unchanged';
    } else if (force) {
      action = dryRun ? 'would-write' : 'wrote';
      if (!dryRun) fs.writeFileSync(target, content);
    } else if (!dryRun && typeof settings.ask === 'function') {
      const confirmed = await settings.ask(rel);
      if (confirmed) {
        action = 'wrote';
        fs.writeFileSync(target, content);
      } else {
        action = 'skipped';
      }
    } else {
      action = dryRun ? 'would-skip' : 'skipped';
    }

    files.push({ path: rel, action });
    if (
      FILLABLE_FILES.has(rel) &&
      action !== 'skipped' &&
      action !== 'would-skip'
    ) {
      tokenHits.push(...remainingTokens(content));
    }
  }

  return {
    dest,
    toolIds,
    files,
    remainingTokens: [...new Set(tokenHits)],
  };
}

module.exports = { install, defaultKitRoot, isoDate };
