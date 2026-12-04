#!/usr/bin/env node
// The designer's feature commands (the protolane plugin's skills), as `key: value` lines on stdout. They push only design/
// branches; handover's draft pull request is the only way anything reaches the default branch.
// start <feature> [--from <branch>] · status · share [--message <text>] · checkpoint <label> [--screen <path> [--click <selector>]]…
// history · restore <label> · variants --path <path> [--click <selector>] <id>… · variants --keep <id>
// brief [<feature>] · handover [--screen <path> [--click <selector>]]… · promote --name <pattern> --section <rules heading> --rule <text> <file>…
// harden · harden --retire <fake file> · preview (setup's last step: runs or reuses the dev server, opens it)
// start branches from the default branch and, when that has no kit, copies only the kit's files from this branch in one
// commit. start and preview also write the designer's allow list to the untracked .claude/settings.local.json, and remove
// the Claude Design sync's gitignored scratch folders (ds-bundle/, .ds-sync/), which the app's lint would scan.
// Exit 0 done, 1 refused or failed (one plain sentence on stderr). Paths and commands: protolane.config.json.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from './capture.mjs';
import { appDir, config, fromRoot } from './config.mjs';
import { copyKit, kitPaths, readConfig, workflow, workflowSource } from './kit.mjs';
import { designPrefix as prefix } from './lane.mjs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tryGit = (...args) => spawnSync('git', args, { encoding: 'utf8' }).status === 0;
const root = git('rev-parse', '--show-toplevel');
const stateFile = join(git('rev-parse', '--absolute-git-dir'), 'prototype-dev.json');

class Refusal extends Error {}
const refuse = (message) => {
  throw new Refusal(message);
};
const print = (fields) => {
  for (const [key, value] of Object.entries(fields)) if (value !== undefined) console.log(`${key}: ${value}`);
};

const defaultBranch = () =>
  (spawnSync('git', ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'], { encoding: 'utf8' }).stdout.trim() || 'origin/main').replace(/^origin\//, '');
const current = () => git('branch', '--show-current');
const changes = () => git('status', '--porcelain').split('\n').filter(Boolean);
const feature = (branch) => branch.split('/').pop() || branch;
const slug = (name) =>
  name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const designerSkills = ['setup', 'brief', 'start', 'status', 'share', 'checkpoint', 'history', 'restore', 'variants', 'handover', 'promote'];
const designerAllow = [
  ...designerSkills.map((s) => `Skill(protolane:${s})`),
  'Edit(./**)',
  'Bash(node scripts/protolane/feature.mjs *)',
  'Bash(node scripts/protolane/ledger.mjs)',
  'Bash(node scripts/protolane/checks.mjs *)',
  'Bash(sh scripts/protolane/setup.sh)',
  'Bash(sh scripts/protolane/check-prod-bundle.sh)',
  ...config.checks.map((c) => `Bash(${c})`),
];

function designerSettings() {
  const file = join(root, '.claude/settings.local.json');
  const settings = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const had = settings.permissions?.allow ?? [];
  const allow = [...new Set([...had, ...designerAllow])];
  if (allow.length !== had.length) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify({ ...settings, permissions: { ...settings.permissions, allow } }, null, 2) + '\n');
  }
  if (!tryGit('check-ignore', '-q', file)) {
    const exclude = git('rev-parse', '--path-format=absolute', '--git-path', 'info/exclude');
    mkdirSync(dirname(exclude), { recursive: true });
    writeFileSync(exclude, `${existsSync(exclude) ? readFileSync(exclude, 'utf8').replace(/\n?$/, '\n') : ''}.claude/settings.local.json\n`);
  }
}

function clearSyncScratch() {
  for (const dir of ['ds-bundle/', '.ds-sync/']) if (existsSync(join(appDir, dir)) && tryGit('check-ignore', '-q', join(appDir, dir))) rmSync(join(appDir, dir), { recursive: true, force: true });
}

function commitAll(message) {
  git('add', '-A');
  git('commit', '-q', '-m', message);
}

async function answers(url) {
  try {
    return (await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000) })).status;
  } catch {
    return 0;
  }
}

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

const readState = () => (existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : null);

async function stopServer(state) {
  if (!state || !alive(state.pid)) return;
  process.kill(-state.pid, 'SIGTERM');
  for (let i = 0; i < 50 && alive(state.pid); i++) await sleep(100);
}

async function startServer(branch) {
  const state = readState();
  if (state?.branch === branch && alive(state.pid) && (await answers(state.url)) === 200) return state.url;
  await stopServer(state);
  const log = stateFile.replace(/json$/, 'log');
  const out = openSync(log, 'w');
  const [bin, ...devArgs] = config.devCommand;
  const child = spawn(bin, devArgs, {
    cwd: appDir,
    detached: true,
    stdio: ['ignore', out, out],
    env: { ...process.env, NO_COLOR: '1' },
  });
  child.unref();
  closeSync(out);
  for (let i = 0; i < 120; i++) {
    const url = readFileSync(log, 'utf8').match(/Local:\s+(http\S+)/)?.[1];
    if (url && (await answers(url)) === 200) {
      writeFileSync(stateFile, JSON.stringify({ pid: child.pid, url, branch }));
      return url;
    }
    if (!alive(child.pid)) break;
    await sleep(500);
  }
  await stopServer({ pid: child.pid });
  refuse(`The app did not start; the last lines it printed are in ${log}.`);
}

async function backendWarning() {
  if (config.signIn !== 'supabase') return undefined;
  const envFile = join(appDir, config.env);
  if (!existsSync(envFile)) return `no ${config.env}, so real pages cannot load data (fakes still work)`;
  const url = readFileSync(envFile, 'utf8').match(/^VITE_SUPABASE_URL=(\S+)/m)?.[1];
  if (!url) return `${config.env} has no VITE_SUPABASE_URL, so real pages cannot load data (fakes still work)`;
  if ((await answers(`${url}/auth/v1/health`)) === 0)
    return `the database at ${new URL(url).host} is not answering, so sign-in and real pages will fail (fakes still work)`;
}

function baseRef(base) {
  if (tryGit('rev-parse', '-q', '--verify', `refs/remotes/origin/${base}`)) return `origin/${base}`;
  if (tryGit('rev-parse', '-q', '--verify', `refs/heads/${base}`)) return base;
  refuse(`There is no branch called ${base} to start from.`);
}

async function start(args) {
  const name = slug(args.filter((a, i) => a !== '--from' && args[i - 1] !== '--from').join(' '));
  if (!name) refuse('Say what the feature is called, for example "start spare parts".');
  const fromIndex = args.indexOf('--from');
  if (!tryGit('fetch', '-q', 'origin')) console.error('start: could not reach GitHub, so the branch starts from the last copy on this computer');
  const base = fromIndex >= 0 ? args[fromIndex + 1] : defaultBranch();
  const target = prefix + name;
  const from = current();
  if (!from) refuse('This copy of the app is not on a branch; ask an engineer to look at it.');
  const ref = baseRef(base);

  let saved;
  const carry = from !== target && changes().length > 0 && (from === defaultBranch() || from === base);
  if (carry) saved = `your unsaved work was carried over from ${from} and saved on ${target}`;
  else if (from !== target && changes().length) {
    commitAll(`Save work in progress before switching to ${name}`);
    saved = `your unsaved work was saved on ${from} before switching`;
  }

  const exists = tryGit('rev-parse', '-q', '--verify', `refs/heads/${target}`);
  const remote = tryGit('rev-parse', '-q', '--verify', `refs/remotes/origin/${target}`);
  const head = git('rev-parse', 'HEAD');
  let kit;
  if (from !== target) {
    const args = exists ? [target] : remote ? ['-c', target, '--track', `origin/${target}`] : ['-c', target, '--no-track', ref];
    const result = spawnSync('git', ['switch', '-q', ...args], { encoding: 'utf8' });
    if (result.status !== 0) refuse(`Could not switch to ${name} without overwriting unsaved work, so nothing was changed. Git said: ${result.stderr.trim()}`);
    if (!exists && !remote) git('config', `branch.${target}.featureBase`, base);
    if (!exists && !remote && !readConfig(root, ref) && readConfig(root, head)) {
      const files = copyKit(root, head, ref);
      git('commit', '-q', '-m', `Add the protolane kit from ${from}`, '--', ...files);
      kit = `copied from ${from} (${files.length} files, nothing else)`;
    }
  }
  if (carry) commitAll(`Save work carried over from ${from}`);

  const folder = fromRoot(config.features, name);
  if (!existsSync(folder)) {
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, '.gitkeep'), '');
    git('add', '--', folder);
    git('commit', '-q', '-m', `Start ${name}`, '--', folder);
  }

  designerSettings();
  clearSyncScratch();
  const url = await startServer(target);
  print({
    feature: name,
    branch: target,
    rules: 'docs/protolane/designer-lane.md',
    resumed: exists || remote ? 'yes' : 'no',
    from: exists || remote ? undefined : base,
    kit,
    saved,
    preview: url,
    warning: await backendWarning(),
  });
}

const historyDir = (name) => fromRoot(config.features, name, 'history');
const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

function checkpoints(name) {
  const history = historyDir(name);
  if (!existsSync(history)) return [];
  return readdirSync(history)
    .filter((entry) => existsSync(join(history, entry, 'checkpoint.json')))
    .sort()
    .map((entry) => ({ entry, ...JSON.parse(readFileSync(join(history, entry, 'checkpoint.json'), 'utf8')) }));
}

function lastCheckpoint(name) {
  const last = checkpoints(name).pop();
  return last ? `${last.label} (${when(last.date)})` : 'none yet';
}

const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function writeHistoryPage(name) {
  const rows = checkpoints(name)
    .reverse()
    .map(
      (c) =>
        `<section><h2>${escape(c.label)}</h2><p>${when(c.date)} · <code>${c.tag}</code></p>` +
        c.screens.map((s) => `<a href="${c.entry}/${s.file}"><img src="${c.entry}/${s.file}" width="320" alt="${escape(s.path)}"></a>`).join('') +
        '</section>',
    )
    .join('\n');
  const page = join(historyDir(name), 'index.html');
  writeFileSync(
    page,
    `<!doctype html>\n<meta charset="utf-8">\n<title>${name}: checkpoints</title>\n<style>body{font:16px system-ui;margin:2rem}img{margin:0 1rem 1rem 0;border:1px solid silver}</style>\n<h1>${name}: checkpoints</h1>\n${rows}\n`,
  );
  const prettier = join(appDir, 'node_modules/.bin/prettier');
  if (existsSync(prettier)) spawnSync(prettier, ['--write', page], { cwd: appDir });
  return page;
}

function onFeature() {
  const branch = current();
  if (!branch || branch === defaultBranch()) refuse(`Checkpoints belong to a feature, and you are on ${branch || 'no branch'}; start a feature first.`);
  return { branch, name: feature(branch) };
}

const option = (args, flag) => args.flatMap((a, i) => (args[i - 1] === flag ? [a] : []));
const positional = (args, ...flags) => args.filter((a, i) => !flags.includes(a) && !flags.includes(args[i - 1]));

async function capture(url, shots) {
  let browser;
  try {
    browser = await openBrowser();
  } catch (error) {
    refuse(error.message);
  }
  try {
    const images = [];
    for (const s of shots) images.push(await browser.shot(new URL(s.path, url).href, s));
    return { images, browser };
  } catch (error) {
    await browser.close();
    refuse(`The screenshots failed: ${error.message}`);
  }
}

const shotFiles = (screens) => screens.map(({ path, click }, i) => ({ path, ...(click ? { click } : {}), file: `${i + 1}-${slug(path) || 'home'}${click ? '-open' : ''}.png` }));
const screensOf = (shots) => shots.map(({ path, click }) => ({ path, click }));

function screenArgs(args) {
  const screens = [];
  args.forEach((a, i) => {
    if (args[i - 1] === '--screen') screens.push({ path: a });
    else if (args[i - 1] === '--click' && screens.length) screens.at(-1).click = a;
  });
  return screens;
}

async function saveCheckpoint(name, branch, label, screens) {
  if (checkpoints(name).some((c) => slug(c.label) === slug(label))) refuse(`There is already a checkpoint called "${label}"; pick another name.`);
  const url = await startServer(branch);
  const { images, browser } = await capture(url, screens);
  await browser.close();
  const date = new Date().toISOString();
  const entry = `${date.slice(0, 19).replace(/[T:]/g, '-')}-${slug(label)}`;
  const tag = `checkpoint/${name}/${entry}`;
  const folder = join(historyDir(name), entry);
  mkdirSync(folder, { recursive: true });
  const shots = shotFiles(screens);
  shots.forEach((s, i) => writeFileSync(join(folder, s.file), images[i]));
  writeFileSync(join(folder, 'checkpoint.json'), JSON.stringify({ label, date, tag, screens: shots }, null, 2) + '\n');
  writeHistoryPage(name);
  commitAll(`Checkpoint: ${label}`);
  git('tag', tag);
  return { tag, shots: shots.length, url, warning: browser.problem };
}

async function checkpoint(args) {
  const { branch, name } = onFeature();
  const label = positional(args, '--screen', '--click').join(' ').trim();
  if (!slug(label)) refuse('Say what to call this checkpoint, for example "checkpoint v1 drawer".');
  const screens = screenArgs(args);
  const saved = await saveCheckpoint(name, branch, label, screens.length ? screens : screensOf(checkpoints(name).pop()?.screens ?? [{ path: '/' }]));
  print({
    feature: name,
    checkpoint: label,
    tag: saved.tag,
    screenshots: saved.shots,
    history: relative(root, join(historyDir(name), 'index.html')),
    warning: saved.warning,
  });
}

function openFile(path) {
  if (process.env.BROWSER === 'none') return;
  spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [path], { detached: true, stdio: 'ignore' }).unref();
}

async function history() {
  const { name } = onFeature();
  const list = checkpoints(name);
  if (!list.length) return print({ feature: name, checkpoints: 'none yet' });
  const page = writeHistoryPage(name);
  openFile(page);
  print({
    feature: name,
    checkpoints: list.map((c) => `${c.label} (${when(c.date)})`).join('; '),
    page: relative(root, page),
  });
}

async function restore(args) {
  const { branch, name } = onFeature();
  const wanted = slug(args.join(' '));
  const list = checkpoints(name);
  const exact = list.filter((c) => slug(c.label) === wanted);
  const matches = exact.length ? exact : list.filter((c) => slug(c.label).startsWith(`${wanted}-`));
  if (!wanted || matches.length !== 1) refuse(`Say which checkpoint to bring back: ${list.map((c) => `"${c.label}"`).join(', ') || 'there are none yet'}.`);
  const target = matches[0];
  const history = `:(exclude)${relative(root, historyDir(name))}`;
  const latest = list.at(-1);
  let saved;
  if (changes().length || !tryGit('diff', '--quiet', latest.tag, 'HEAD', '--', '.', history)) {
    const label = `before restoring ${target.label}, ${when(new Date().toISOString())}`;
    await saveCheckpoint(name, branch, label, screensOf(latest.screens));
    saved = label;
  }
  git('restore', '--source', target.tag, '--staged', '--worktree', '--', '.', history);
  if (changes().length) git('commit', '-q', '-m', `Restore ${target.label}`);
  print({
    feature: name,
    restored: target.label,
    saved: saved ? `your later work was saved first as the checkpoint "${saved}"` : 'nothing new since the last checkpoint',
    checkpoints: checkpoints(name)
      .map((c) => c.label)
      .join('; '),
    preview: await startServer(branch),
  });
}

async function variants(args) {
  const { branch, name } = onFeature();
  const keep = option(args, '--keep')[0];
  if (keep) {
    const screen = keep.replace(/-[a-z]$/, '');
    const found = spawnSync('git', ['grep', '-n', '-e', `${screen}-`, '--', '.', `:(exclude)${config.features}`, `:(exclude).claude`], {
      cwd: root,
      encoding: 'utf8',
    }).stdout.trim();
    print({ feature: name, kept: keep, leftover: found ? found.split('\n').join('; ') : 'none' });
    if (found) process.exitCode = 1;
    return;
  }
  const ids = positional(args, '--path', '--click');
  const path = option(args, '--path')[0];
  const bad = ids.find((id) => !/^variant-[a-z0-9-]+-[a-z]$/.test(id));
  if (!path || ids.length < 2 || ids.length > 3 || bad)
    refuse('Name the screen path and two or three option ids shaped variant-<screen>-<letter>, for example variant-record-open-a.');
  const screen = ids[0].replace(/-[a-z]$/, '');
  const url = await startServer(branch);
  const click = option(args, '--click')[0];
  const link = (id) => {
    const target = new URL(path, url);
    target.searchParams.set('variant', id);
    return target.href;
  };
  const { images, browser } = await capture(
    url,
    ids.map((id) => ({ path: link(id), click })),
  );
  const image = await browser.sideBySide(ids.map((id, i) => ({ label: `Option ${id.at(-1).toUpperCase()}`, image: images[i] })));
  await browser.close();
  const file = fromRoot(config.features, name, `variants-${screen.replace(/^variant-/, '')}.png`);
  writeFileSync(file, image);
  print({
    feature: name,
    options: ids.map((id) => `Option ${id.at(-1).toUpperCase()} ${link(id)}`).join('; '),
    image: relative(root, file),
    warning: browser.problem,
  });
}

function ledgerFor(name) {
  const result = spawnSync(process.execPath, [fromRoot('scripts/protolane/ledger.mjs')], { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) refuse(`The list of fakes could not be rebuilt: ${result.stderr.trim()}`);
  return JSON.parse(readFileSync(fromRoot(config.prototype, 'ledger.json'), 'utf8')).fakes.filter((f) => f.feature === name);
}
const fakes = (name) => ledgerFor(name).length;

async function preview(branch) {
  const state = readState();
  if (!state || !alive(state.pid) || (await answers(state.url)) !== 200) return 'not running';
  if (state.branch !== branch) return `running at ${state.url}, but still showing ${state.branch}`;
  return `running at ${state.url}`;
}

async function openPreview() {
  designerSettings();
  clearSyncScratch();
  const branch = current();
  const before = readState();
  const url = await startServer(branch);
  if (before?.pid === readState().pid) openFile(url);
  print({ branch, preview: `running at ${url}, opened`, warning: await backendWarning() });
}

async function status() {
  const branch = current();
  const main = defaultBranch();
  const name = branch && branch !== main ? feature(branch) : undefined;
  const fakeCount = name ? fakes(name) : undefined;
  const unsaved = changes().length;
  print({
    feature: name ?? `none (on ${branch || 'no branch'}, the live app)`,
    branch: branch || 'none',
    preview: await preview(branch),
    'unsaved changes': unsaved ? `${unsaved} ${unsaved === 1 ? 'file' : 'files'}` : 'none',
    fakes: fakeCount,
    'last checkpoint': name ? lastCheckpoint(name) : undefined,
  });
}

const repo = () => config.repo || gh('repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner');

function gh(...args) {
  const result = spawnSync('gh', args, { encoding: 'utf8' });
  if (result.error) refuse('This needs the GitHub app (gh) on this computer; setup installs it.');
  if (result.status !== 0) refuse(`GitHub did not answer: ${result.stderr.trim()}`);
  return result.stdout.trim();
}

function previewState(sha) {
  const { source, match } = config.preview;
  if (source === 'vercel') {
    const status = JSON.parse(gh('api', `repos/${repo()}/commits/${sha}/statuses`, '--jq', '[.[] | select(.context == "Vercel")][0] // {} | {state, url: .target_url} | tojson'));
    if (status.state !== 'success') return status;
    const summaries = gh('api', `repos/${repo()}/commits/${sha}/check-runs`, '--jq', '.check_runs[] | select(.app.slug | test("vercel")) | .output.summary // ""');
    const host = summaries.match(/\/open-feedback\/([a-z0-9.-]+\.vercel\.app)/)?.[1];
    return host ? { state: 'success', url: `https://${host}/` } : status;
  }
  if (source === 'status') {
    const query = `[.[] | select(.context | startswith(${JSON.stringify(match)}))][0] // {} | {state, url: .target_url} | tojson`;
    return JSON.parse(gh('api', `repos/${repo()}/commits/${sha}/statuses`, '--jq', query));
  }
  const id = gh('api', `repos/${repo()}/deployments?sha=${sha}`, '--jq', `[.[] | select(.environment | startswith(${JSON.stringify(match)}))][0].id // ""`);
  if (!id) return {};
  return JSON.parse(gh('api', `repos/${repo()}/deployments/${id}/statuses`, '--jq', '.[0] // {} | {state, url: .environment_url} | tojson'));
}

const building = ['pending', 'queued', 'in_progress'];

async function previewLink(sha, pushed) {
  for (let i = 0; i < 54; i++) {
    const found = previewState(sha);
    if (found.state === 'success') return found.url;
    if (!pushed && !building.includes(found.state)) return undefined;
    if (found.state && !building.includes(found.state))
      refuse('The preview did not build; an engineer can see why under the Actions tab on GitHub.');
    await sleep(10_000);
  }
  refuse('The preview is taking longer than 9 minutes; run share again in a few minutes to get the link.');
}

async function share(args) {
  const branch = current();
  const main = defaultBranch();
  if (!branch || branch === main)
    refuse(`Share works on a feature, and you are on ${branch || 'no branch'}, which deploys to the live app; start a feature first.`);
  const name = feature(branch);
  const fakeCount = fakes(name);
  const messageIndex = args.indexOf('--message');
  if (changes().length) commitAll(messageIndex >= 0 ? args[messageIndex + 1] : `Share ${name}`);
  const head = git('rev-parse', 'HEAD');
  const pushed = spawnSync('git', ['rev-parse', '-q', '--verify', `refs/remotes/origin/${branch}`], { encoding: 'utf8' }).stdout.trim() !== head;
  const push = spawnSync('git', ['push', '-q', '-u', 'origin', 'HEAD'], { encoding: 'utf8' });
  if (push.status !== 0) refuse(`The branch could not be sent to GitHub, so nothing was shared. Git said: ${push.stderr.trim()}`);
  if (config.preview.source === 'deployment' && !Number(gh('api', `repos/${repo()}/deployments?per_page=100`, '--jq', `[.[] | select(.environment | startswith(${JSON.stringify(config.preview.match)}))] | length`)))
    return print({
      feature: name,
      branch: `${branch} (${pushed ? 'pushed' : 'nothing new to send'})`,
      link: `none: ${repo()} has no branch previews, so there is no link to share; the work is saved on GitHub on ${branch}, and checkpoint screenshots can be sent instead`,
      fakes: fakeCount,
    });
  const link = await previewLink(head, pushed);
  if (!link)
    return print({
      feature: name,
      branch: `${branch} (nothing new to send)`,
      link: `none: nothing changed since this was last sent, so no new preview was built; change something and share again`,
      fakes: fakeCount,
    });
  const code = await answers(link);
  const base = git('config', '--default', main, `branch.${branch}.featureBase`);
  const since = tryGit('rev-parse', '-q', '--verify', `refs/remotes/origin/${base}`) ? `origin/${base}` : base;
  print({
    feature: name,
    branch: `${branch} (${pushed ? 'pushed' : 'nothing new to send'})`,
    link,
    login:
      code === 200
        ? 'none: anyone with the link can open it'
        : code === 0
          ? 'unknown: the link did not answer within 5 seconds, so who can open it is not known yet'
          : `needed: only people signed in to the team's ${config.preview.host} account can open it`,
    fakes: fakeCount,
    changes: git('log', '--format=%s', '-n', '8', `${since}..HEAD`).split('\n').filter(Boolean).join('; ') || 'none',
  });
}

const briefHeadings = ['User problem', 'Who asked and why', 'Goals', 'Out of scope', 'Open questions', 'Insights', 'Sources'];
const handoverNotes = ['Summary', 'Decisions', 'Open questions', 'Not designed'];
const featureDir = (name) => fromRoot(config.features, name);

function sections(text) {
  const found = new Map();
  let heading;
  for (const line of text.split('\n')) {
    const match = line.match(/^## (.+?)\s*$/);
    if (match) found.set((heading = match[1]), []);
    else if (heading) found.get(heading).push(line);
  }
  return new Map([...found].map(([h, lines]) => [h, lines.join('\n').trim()]));
}

const missingIn = (found, headings) => headings.filter((h) => !found.get(h));
const readIf = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');

async function brief(args) {
  const branch = current();
  const name = slug(args.join(' ')) || (branch && branch !== defaultBranch() ? feature(branch) : '');
  if (!name) refuse('Say which feature the brief is for, for example "brief spare parts".');
  const file = join(featureDir(name), 'brief.md');
  if (!existsSync(file)) refuse(`There is no brief yet at ${relative(root, file)}.`);
  const missing = missingIn(sections(readFileSync(file, 'utf8')), briefHeadings);
  print({
    feature: name,
    brief: relative(root, file),
    headings: `${briefHeadings.length - missing.length} of ${briefHeadings.length}`,
    missing: missing.join('; ') || 'none',
  });
  if (missing.length) process.exitCode = 1;
}

function screenSection(shots) {
  return shots
    .map((s) => `### \`${s.path}\`\n\nOn this branch's preview (or the app run locally), sign in and open \`${s.path}\`.\n\n![${s.path}](handover/${s.file})`)
    .join('\n\n');
}

const taskSection = (list) =>
  list.length
    ? list.map((f) => `- [ ] ${f.task}. Replaces the ${f.kind} \`${f.file}\`, used by ${f.screens.map((s) => `\`${s}\``).join(', ')}. ${f.why}`).join('\n')
    : 'None: nothing on this feature is fake.';

const contractSection = (list) => (list.length ? list.map((f) => `### ${f.standsInFor}\n\n\`\`\`\n${f.contract}\n\`\`\``).join('\n\n') : 'None.');

async function handover(args) {
  const { branch, name } = onFeature();
  const folder = featureDir(name);
  const briefFile = join(folder, 'brief.md');
  const briefed = sections(readIf(briefFile));
  const briefMissing = missingIn(briefed, [...briefHeadings, 'User stories']);
  if (briefMissing.length) refuse(`The brief at ${relative(root, briefFile)} needs these sections first: ${briefMissing.join(', ')}.`);
  const file = join(folder, 'handover.md');
  const notes = sections(readIf(file));
  const notesMissing = missingIn(notes, handoverNotes);
  if (notesMissing.length) refuse(`Write these sections into ${relative(root, file)} first: ${notesMissing.join(', ')}.`);

  const list = ledgerFor(name);
  const asked = screenArgs(args);
  const screens = asked.length
    ? asked
    : screensOf(checkpoints(name).pop()?.screens ?? [...new Set(list.flatMap((f) => f.screens))].map((path) => ({ path })));
  if (!screens.length) refuse('Say which screens to show, for example --screen /spare-parts.');
  const url = await startServer(branch);
  const { images, browser } = await capture(url, screens);
  await browser.close();
  mkdirSync(join(folder, 'handover'), { recursive: true });
  const shots = shotFiles(screens);
  shots.forEach((s, i) => writeFileSync(join(folder, 'handover', s.file), images[i]));

  const page = [
    `# ${name}: handover\n\nBranch \`${branch}\` · brief: [brief.md](brief.md)`,
    `## Summary\n\n${notes.get('Summary')}`,
    `## Screens\n\n${screenSection(shots)}`,
    `## Decisions\n\n${notes.get('Decisions')}`,
    `## Engineering tasks\n\nFrom \`${config.prototype}/ledger.json\`; the \`ledger\` check stays red until each is done (the harden skill walks them).\n\n${taskSection(list)}`,
    `## Proposed contracts\n\nIn \`${config.contract}\`; the fakes are typed against them.\n\n${contractSection(list)}`,
    `## Open questions\n\n${notes.get('Open questions')}`,
    `## Not designed\n\n${notes.get('Not designed')}`,
  ].join('\n\n');
  writeFileSync(file, page + '\n');
  if (existsSync(fromRoot(workflowSource)) && readIf(fromRoot(workflowSource)) !== readIf(fromRoot(workflow))) {
    mkdirSync(dirname(fromRoot(workflow)), { recursive: true });
    writeFileSync(fromRoot(workflow), readFileSync(fromRoot(workflowSource)));
  }
  if (changes().length) commitAll(`Handover: ${name}`);
  const push = spawnSync('git', ['push', '-q', '-u', 'origin', 'HEAD'], { encoding: 'utf8' });
  if (push.status !== 0) refuse(`The branch could not be sent to GitHub, so there is no pull request. Git said: ${push.stderr.trim()}`);

  const blob = `https://github.com/${repo()}/blob/${git('rev-parse', 'HEAD')}/`;
  const base = `${blob}${relative(root, folder)}/`;
  const main = defaultBranch();
  const mainRef = tryGit('rev-parse', '-q', '--verify', `refs/remotes/origin/${main}`) ? `origin/${main}` : main;
  const kitFiles = new Set([...kitPaths(root, 'HEAD', mainRef), workflow]);
  const since = (...a) => git(...a, `${mainRef}...HEAD`).split('\n').filter(Boolean);
  const carried = since('diff', '--name-only', '--no-renames').filter((f) => kitFiles.has(f));
  const promoted = since('log', '--format=- %s', '--grep', '^Promote ');
  const extra = [
    promoted.length && `## Design-system proposals\n\nFor the design-system owner${config.owner ? ` (@${config.owner})` : ''} to review with this feature:\n\n${promoted.join('\n')}`,
    carried.length &&
      `## Kit files\n\nThis pull request also carries the protolane kit, ${carried.length} files; what each changes for engineers: [docs/protolane/engineers.md](${blob}docs/protolane/engineers.md).\n\n${carried.map((f) => `- \`${f}\``).join('\n')}`,
  ].filter(Boolean);
  const body = [page, ...extra]
    .join('\n\n')
    .replace(/\]\((?!https?:)([^)]+)\)/g, (_, path) => `](${base}${path}${path.endsWith('.png') ? '?raw=true' : ''})`);
  const bodyFile = join(git('rev-parse', '--absolute-git-dir'), 'handover-body.md');
  writeFileSync(bodyFile, body + '\n');
  const open = gh('pr', 'list', '--repo', repo(), '--head', branch, '--state', 'open', '--json', 'url', '--jq', '.[0].url // ""');
  const pr = open || gh('pr', 'create', '--repo', repo(), '--draft', '--base', main, '--head', branch, '--title', `feat: ${name}`, '--body-file', bodyFile);
  if (open) gh('pr', 'edit', open, '--repo', repo(), '--body-file', bodyFile);
  print({
    feature: name,
    handover: relative(root, file),
    screens: shots.length,
    tasks: list.length,
    'kit files': carried.length,
    pr: `${pr} (draft)`,
    warning: browser.problem,
  });
}

async function promote(args) {
  const { branch, name } = onFeature();
  const pattern = option(args, '--name')[0]?.trim();
  const section = option(args, '--section')[0]?.trim();
  const rule = option(args, '--rule')[0]?.trim().replace(/^-\s*/, '');
  const files = positional(args, '--name', '--section', '--rule');
  const component = files.find((f) => !f.endsWith('.stories.tsx'));
  const story = files.find((f) => f.endsWith('.stories.tsx'));
  const inLibrary = (f) => f && f.startsWith(`${config.components}/`) && /\.tsx$/.test(f);
  if (!pattern || !section || !rule || files.length !== 2 || !inLibrary(component) || !inLibrary(story))
    refuse(`Name the pattern, the rules section and the rule, plus one component and its story in ${config.components}.`);
  const main = defaultBranch();
  tryGit('fetch', '-q', 'origin', main);
  const mainRef = tryGit('rev-parse', '-q', '--verify', `refs/remotes/origin/${main}`) ? `origin/${main}` : main;
  const same = (f) => tryGit('diff', '--quiet', mainRef, '--', f) && tryGit('cat-file', '-e', `${mainRef}:${f}`);
  if (same(component) && same(story)) refuse(`${component} and ${story} are the same as on ${main}, so there is nothing new to propose.`);

  const touched = [component, story, 'design-system/RULES.md'];
  const isNew = !tryGit('cat-file', '-e', `${mainRef}:${component}`);
  if (isNew && config.componentIndex) {
    const names = [...readFileSync(fromRoot(component), 'utf8').matchAll(/^export (?:function|const|class|(type|interface)) (\w+)/gm)];
    const exports = names.map((m) => (m[1] ? `type ${m[2]}` : m[2])).join(', ');
    const from = relative(dirname(config.componentIndex), component).replace(/\.tsx$/, '');
    const index = readFileSync(fromRoot(config.componentIndex), 'utf8');
    const line = `export { ${exports} } from './${from}';\n`;
    if (!index.includes(line)) writeFileSync(fromRoot(config.componentIndex), index.replace(/\n?$/, '\n') + line);
    touched.push(config.componentIndex);
  }
  const rulesFile = fromRoot('design-system/RULES.md');
  const lines = readIf(rulesFile).trimEnd().split('\n');
  if (!lines.some((l) => l === `- ${rule}`)) {
    const at = lines.indexOf(`## ${section}`);
    if (at < 0) lines.push('', `## ${section}`, '', `- ${rule}`);
    else {
      let end = lines.findIndex((l, i) => i > at && l.startsWith('## '));
      if (end < 0) end = lines.length;
      while (end > at + 1 && !lines[end - 1].trim()) end--;
      lines.splice(end, 0, `- ${rule}`);
    }
    writeFileSync(rulesFile, lines.join('\n') + '\n');
  }
  git('add', '--', ...touched);
  git('commit', '-q', '-m', `Promote ${pattern} to the design system (${section}: ${rule})`, '--', ...touched);
  print({
    feature: name,
    pattern,
    branch,
    pr: 'none: the proposal travels in this feature\'s handover, which lists it for the design-system owner',
    owner: config.owner ? `@${config.owner}` : 'nobody named yet (owner in protolane.config.json)',
    files: touched.join('; '),
  });
}

async function harden(args) {
  const { name } = onFeature();
  const lane = process.env.LANE === 'engineer';
  const retire = option(args, '--retire')[0];
  if (!retire) {
    const list = ledgerFor(name);
    print({ feature: name, lane: lane ? 'engineer' : 'designer: start Claude with LANE=engineer to build the real thing', fakes: list.length });
    list.forEach((f, i) =>
      print({ [`fake ${i + 1}`]: `${f.kind} · ${f.standsInFor} · ${f.file}`, [`task ${i + 1}`]: f.task, [`screens ${i + 1}`]: f.screens.join(', ') }),
    );
    return;
  }
  if (!lane) refuse('Replacing a fake is engineering work: start Claude with LANE=engineer (docs/protolane/engineers.md).');
  const fake = ledgerFor(name).find((f) => f.file === retire);
  if (!fake) refuse(`${retire} is not one of ${name}'s fakes; run harden without --retire to list them.`);
  git('rm', '-q', '--', retire);
  const left = ledgerFor(name);
  commitAll(`Harden: real ${fake.standsInFor}, fake removed`);
  print({
    feature: name,
    retired: `${fake.standsInFor} (${retire})`,
    fixture: `git show ${git('rev-parse', '--short', 'HEAD')}^:${retire}`,
    remaining: left.length,
  });
}

const [command, ...args] = process.argv.slice(2);
const commands = { start, status, preview: openPreview, share, checkpoint, history, restore, variants, brief, handover, promote, harden };
try {
  if (!commands[command])
    refuse(
      'Usage: feature.mjs start | status | preview | share | checkpoint | history | restore | variants | brief | handover | promote | harden (see the header of scripts/protolane/feature.mjs)',
    );
  await commands[command](args);
} catch (error) {
  if (!(error instanceof Refusal)) throw error;
  console.error(error.message);
  process.exit(1);
}
