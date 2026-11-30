#!/usr/bin/env node
// Claude Code PreToolUse hook for Write, Edit and MultiEdit, registered by the protolane plugin (hooks/hooks.json).
// On a design/ branch only (lane.mjs), refuses an edit to a protected path (protolane.config.json → protected, or
// .github/CODEOWNERS) unless the session runs with LANE=engineer, and new text with a raw colour, an arbitrary size
// or a deprecated-component import (design-rules.mjs). Off design/ branches it allows everything.
// Exit 0 allowed, 2 refused with the reason on stderr, which Claude reads. docs/protolane/engineers.md → "Checks".
import { readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { config } from './config.mjs';
import { codeowners, inDesignScope, protectedBy, violations } from './design-rules.mjs';
import { designer } from './lane.mjs';

const input = JSON.parse(readFileSync(0, 'utf8'));
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const { file_path: target, content, new_string: newString, edits = [] } = input.tool_input ?? {};
const file = target ? relative(root, resolve(root, target)).split(sep).join('/') : '';
if (!file || file.startsWith('..') || !designer(root)) process.exit(0);

const read = (path) => {
  try {
    return readFileSync(resolve(root, path), 'utf8');
  } catch {
    return '';
  }
};

function refuse(reason) {
  console.error(reason);
  process.exit(2);
}

const sources = [
  ['protolane.config.json', config.protected ?? []],
  ['.github/CODEOWNERS', codeowners(read('.github/CODEOWNERS'))],
];
const [source, owned] = process.env.LANE === 'engineer' ? [] : (sources.map(([name, list]) => [name, protectedBy(file, list)]).find(([, p]) => p) ?? []);
if (owned) {
  refuse(
    `Refused: ${file} is a protected path (${owned} in ${source}). Auth, permissions, payments and migrations belong to engineering. ` +
      'Do not edit it or work around this; say in one sentence that engineering owns it and offer a faked version (' + config.prototype + '/fakes/README.md).',
  );
}

if (inDesignScope(file)) {
  const text = [content, newString, ...edits.map((e) => e.new_string)].filter((s) => typeof s === 'string').join('\n');
  const found = violations(text, JSON.parse(read('design-system/deprecated.json') || '[]'));
  if (found.length) refuse(`Refused: ${file}: ${found.map((v) => `\`${v.match}\` (${v.rule}): ${v.fix}`).join('. ')}. Rewrite the edit and try again.`);
}
