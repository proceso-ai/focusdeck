#!/usr/bin/env node
// CI checks: node scripts/protolane/checks.mjs design-system [--baseline] | quarantine | ledger.
// design-system: no off-token value beyond design-system/baseline.json (--baseline records today's); quarantine: product code never imports the prototype folder; ledger: the
// ledger is current and lists no fake outside ledger-exceptions.json. Off a design/ branch, design-system and ledger
// look only at the files the change touches (in CI, HEAD^1 to HEAD) and only warn. Exit 0 clean or advisory,
// 1 found, 2 usage. docs/protolane/engineers.md → "Checks".
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { config, root } from './config.mjs';
import { inDesignScope, inProductCode, prototypeImports, violations } from './design-rules.mjs';
import { designer } from './lane.mjs';

const read = (path) => readFileSync(join(root, path), 'utf8');
const files = () =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((f) => f && existsSync(join(root, f)));
const ledgerFile = `${config.prototype}/ledger.json`;
const exceptionsFile = `${config.prototype}/ledger-exceptions.json`;

const advisory = ['design-system', 'ledger'].includes(process.argv[2]) && process.argv[3] !== '--baseline' && !designer(root);
const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });

function changedFiles() {
  const defaultBranch = git('symbolic-ref', '--short', 'refs/remotes/origin/HEAD').stdout.trim() || 'origin/main';
  const base = process.env.GITHUB_ACTIONS ? 'HEAD^1' : git('merge-base', 'HEAD', defaultBranch).stdout.trim() || 'HEAD';
  const diff = git('diff', '--name-only', base);
  if (diff.status !== 0) {
    console.log(`::warning title=protolane::could not tell which files this change touches (${base}), so nothing was checked`);
    process.exit(0);
  }
  return new Set([...diff.stdout.split('\n'), ...git('ls-files', '--others', '--exclude-standard').stdout.split('\n')].filter(Boolean));
}
const changed = advisory ? changedFiles() : undefined;

function report(name, problems, clean) {
  if (advisory) {
    for (const p of problems) console.log(`::warning title=${name} (advisory off design/ branches)::${p}`);
    console.log(`${name}: ${problems.length ? `${problems.length} problem(s), advisory` : clean} (changed files only)`);
    process.exit(0);
  }
  for (const p of problems) console.error(p);
  console.log(problems.length ? `${name}: ${problems.length} problem(s)` : `${name}: ${clean}`);
  process.exit(problems.length ? 1 : 0);
}

const baselineFile = 'design-system/baseline.json';

function designSystem() {
  const deprecated = JSON.parse(read('design-system/deprecated.json'));
  const found = files()
    .filter((file) => inDesignScope(file) && (!changed || changed.has(file)))
    .flatMap((file) => violations(read(file), deprecated).map((v) => ({ file, ...v })));
  const key = (v) => `${v.file} ${v.match}`;
  if (process.argv[3] === '--baseline') {
    const counts = Object.fromEntries(Object.entries(Object.groupBy(found, key)).map(([k, list]) => [k, list.length]));
    writeFileSync(join(root, baselineFile), JSON.stringify(counts, null, 2) + '\n');
    console.log(`design-system: ${found.length} existing off-token value(s) written to ${baselineFile}`);
    process.exit(0);
  }
  const allowed = existsSync(join(root, baselineFile)) ? JSON.parse(read(baselineFile)) : {};
  const seen = {};
  let known = 0;
  const problems = [];
  for (const v of found) {
    seen[key(v)] = (seen[key(v)] ?? 0) + 1;
    if (seen[key(v)] <= (allowed[key(v)] ?? 0)) known++;
    else problems.push(`${v.file}:${v.line} ${v.rule} \`${v.match}\`: ${v.fix}`);
  }
  if (known) console.log(`::warning title=Design-system baseline::${known} off-token value(s) predate the kit (${baselineFile}); fix them over time`);
  report('design-system', problems, 'no new off-token values');
}

function quarantine() {
  const problems = files()
    .filter(inProductCode)
    .flatMap((file) => prototypeImports(file, read(file)).map((i) => `${file}:${i.line} imports ${i.specifier}: product code never imports from ${config.prototype}/`));
  report('quarantine', problems, `product code imports nothing from ${config.prototype}/`);
}

function ledger() {
  if (changed && ![...changed].some((f) => f.startsWith(`${config.prototype}/`))) report('ledger', [], `this change touches nothing under ${config.prototype}/`);
  if (spawnSync(process.execPath, ['scripts/protolane/ledger.mjs'], { cwd: root, stdio: 'inherit' }).status !== 0)
    report('ledger', [`${ledgerFile} could not be rebuilt: a fake's header is incomplete (above)`], '');
  const problems = [];
  if (spawnSync('git', ['diff', '--quiet', '--', ledgerFile], { cwd: root }).status !== 0) {
    problems.push(`${ledgerFile} is out of date: run node scripts/protolane/ledger.mjs and commit it`);
  }
  const exceptions = JSON.parse(read(exceptionsFile));
  for (const e of exceptions) {
    if (!['feature', 'why', 'approved_by'].every((k) => typeof e[k] === 'string' && e[k].trim())) {
      problems.push(`${exceptionsFile}: every exception needs feature, why and approved_by: ${JSON.stringify(e)}`);
    }
  }
  const counts = Object.groupBy(JSON.parse(read(ledgerFile)).fakes, (f) => f.feature);
  for (const [feature, fakes] of Object.entries(counts)) {
    const exception = exceptions.find((e) => e.feature === feature);
    if (exception) {
      console.log(`::warning title=Ledger exception::${feature} merges with ${fakes.length} fake(s): ${exception.why} (approved by ${exception.approved_by})`);
    } else {
      problems.push(
        `${feature} still has ${fakes.length} fake(s) in ${ledgerFile}: replace them with the real thing, or add an exception to ${exceptionsFile}`,
      );
    }
  }
  report('ledger', problems, 'no fake without an exception');
}

const checks = { 'design-system': designSystem, quarantine, ledger };
const check = checks[process.argv[2]];
if (!check) {
  console.error(`usage: node scripts/protolane/checks.mjs ${Object.keys(checks).join(' | ')}`);
  process.exit(2);
}
check();
