#!/usr/bin/env node
// Claude Code SessionStart hook, registered by the protolane plugin (hooks/hooks.json). On a design/ branch it prints
// docs/protolane/designer-lane.md, which Claude reads as the session's designer rules; elsewhere it prints nothing.
// Exit 0.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { branch, designer } from './lane.mjs';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const rules = join(root, 'docs/protolane/designer-lane.md');
if (designer(root) && existsSync(rules)) {
  console.log(`This is a designer session (branch ${branch(root)}). Follow these rules for the whole session.\n`);
  console.log(readFileSync(rules, 'utf8'));
}
