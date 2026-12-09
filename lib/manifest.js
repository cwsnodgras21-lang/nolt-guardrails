'use strict';

const { UsageError } = require('./errors');

// Files every install copies. Tool pointer files are added from TOOLS.
const CORE_FILES = [
  'AGENTS.md',
  'PROMPTS.md',
  'docs/PROJECT_CONTEXT.md',
  'docs/ARCHITECTURE.md',
  'docs/RULES.md',
  'docs/adr/DECISIONS.md',
  'docs/adr/0000-template.md',
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/ISSUE_TEMPLATE/change_request.md',
];

// One entry per tool whose docs name a project file other than AGENTS.md.
// `codex` is a real choice with no extra file: Codex reads AGENTS.md.
// Junie and Cline do too, and are documented in the README rather than
// listed here, because a Junie `.junie/AGENTS.md` would hide the root file.
const TOOLS = [
  { id: 'claude', files: ['CLAUDE.md'] },
  { id: 'cursor', files: ['.cursor/rules/project.mdc'] },
  { id: 'windsurf', files: ['.windsurf/rules/project.md'] },
  { id: 'devin', files: ['.devin/rules/project.md'] },
  { id: 'copilot', files: ['.github/copilot-instructions.md'] },
  { id: 'gemini', files: ['GEMINI.md'] },
  { id: 'aider', files: ['.aider.conf.yml'] },
  { id: 'amazonq', files: ['.amazonq/rules/project.md'] },
  { id: 'codex', files: [] },
];

const ALIASES = {
  'github-copilot': 'copilot',
  'openai-codex': 'codex',
  'gemini-cli': 'gemini',
  'amazon-q': 'amazonq',
  'amazon-q-developer': 'amazonq',
};

const TOOL_IDS = new Set(TOOLS.map((tool) => tool.id));

const FILLABLE_FILES = new Set([
  'docs/PROJECT_CONTEXT.md',
  'docs/ARCHITECTURE.md',
]);

function parseToolList(value) {
  if (value == null) return null;
  const text = String(value).trim();
  if (text.toLowerCase() === 'all') return null;
  const parts = text
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  if (parts.length === 0) {
    throw new UsageError('--tools needs a comma-separated list, or "all".');
  }
  return parts;
}

function resolveToolIds(names) {
  if (names == null) return TOOLS.map((tool) => tool.id);
  const ids = [];
  const unknown = [];
  for (const name of names) {
    const id = ALIASES[name] || name;
    if (!TOOL_IDS.has(id)) unknown.push(name);
    else if (!ids.includes(id)) ids.push(id);
  }
  if (unknown.length > 0) {
    throw new UsageError(
      `Unknown tool: ${unknown.join(', ')}. Known tools: ${TOOLS.map((tool) => tool.id).join(', ')}.`,
    );
  }
  return ids;
}

function filesFor(toolIds) {
  const selected = new Set(toolIds);
  const files = [...CORE_FILES];
  for (const tool of TOOLS) {
    if (!selected.has(tool.id)) continue;
    for (const file of tool.files) {
      if (!files.includes(file)) files.push(file);
    }
  }
  return files;
}

module.exports = {
  ALIASES,
  CORE_FILES,
  FILLABLE_FILES,
  TOOLS,
  filesFor,
  parseToolList,
  resolveToolIds,
};
