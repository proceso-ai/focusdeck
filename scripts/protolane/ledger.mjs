#!/usr/bin/env node
// Regenerates <prototype>/ledger.json from the header of every fake in <prototype>/fakes/ (protolane.config.json).
// Exit 0 written, 1 when a fake's header is missing or incomplete. Header format: <prototype>/fakes/README.md.
import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { appDir, config, fromRoot } from './config.mjs';

const fakesDir = fromRoot(config.prototype, 'fakes');
const ledgerPath = fromRoot(config.prototype, 'ledger.json');
const tags = ['fake', 'feature', 'for', 'why', 'contract', 'screens'];
const kinds = ['stand-in', 'overlay'];

function parse(file, source) {
  const block = source.match(/^\/\*\*([\s\S]*?)\*\//)?.[1] ?? '';
  const header = {};
  let tag;
  for (const line of block.split('\n').map((l) => l.replace(/^\s*\*\s?/, '').trim())) {
    const match = line.match(/^@(\w+)\s+(.*)$/);
    if (match) header[(tag = match[1])] = match[2];
    else if (tag && line) header[tag] += ` ${line}`;
  }
  const missing = tags.filter((t) => !header[t]);
  if (missing.length || !kinds.includes(header.fake)) {
    console.error(`ledger: ${file} needs a header with @${tags.join(', @')} (@fake is ${kinds.join(' or ')}); missing: ${missing.join(', ') || '@fake kind'}`);
    process.exit(1);
  }
  return {
    feature: header.feature,
    kind: header.fake,
    file: `${config.prototype}/fakes/${file}`,
    standsInFor: header.for,
    why: header.why,
    contract: header.contract,
    screens: header.screens.split(/,\s*/),
    task: header.fake === 'stand-in' ? `Build ${header.for} returning ${header.contract}` : `Add to the real ${header.for}: ${header.contract}`,
  };
}

const files = existsSync(fakesDir)
  ? (await readdir(fakesDir, { recursive: true })).filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f)).sort()
  : [];
const fakes = [];
for (const file of files) fakes.push(parse(file, await readFile(join(fakesDir, file), 'utf8')));

const ledger = { generated: 'by scripts/protolane/ledger.mjs from the fake headers; never edit by hand', fakes };
function appPrettier() {
  try {
    return createRequire(join(appDir, 'package.json'))('prettier');
  } catch (error) {
    if (error.code === 'MODULE_NOT_FOUND') return null;
    throw error;
  }
}
async function format(text) {
  const prettier = appPrettier();
  if (!prettier) return JSON.stringify(JSON.parse(text), null, 2) + '\n';
  return prettier.format(text, { ...(await prettier.resolveConfig(ledgerPath)), filepath: ledgerPath });
}
await writeFile(ledgerPath, await format(JSON.stringify(ledger)));
console.log(`ledger: ${fakes.length} fake(s) in ${config.prototype}/ledger.json`);
