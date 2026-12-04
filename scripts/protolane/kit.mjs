// The kit's files in a client repository. adopt lists them for engineers; start and the plugin's begin copy them onto a
// fresh design/ branch from the default branch, so one feature's screens and fakes never travel into the next one.
// Reasoning: DECISIONS.md → "Designer-only setup". Reads no config file, so the plugin can import it on a repo with no kit.
import { spawnSync } from 'node:child_process';

const git = (root, ...args) => spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const lines = (text) => text.split('\n').filter(Boolean);

export const workflow = '.github/workflows/protolane.yml';
export const workflowSource = 'scripts/protolane/protolane.yml';

const featureFake = (config, file) => file.startsWith(`${config.prototype}/fakes/`) && file !== `${config.prototype}/fakes/README.md`;

export const kitFile = (config, file) =>
  ([`${config.prototype}/`, 'design-system/', 'scripts/protolane/', 'docs/protolane/'].some((d) => file.startsWith(d)) && !featureFake(config, file)) ||
  [config.variantHook, 'protolane.config.json', '.claude/launch.json', '.claude/settings.json', workflow].includes(file) ||
  /(^|\/)instrumentation(-client)?\.ts$/.test(file);

const wiringFile = (file) =>
  /(^|\/)((vite|next)\.config\.[cm]?[jt]s|package\.json|package-lock\.json|yarn\.lock|pnpm-lock\.yaml|pnpm-workspace\.yaml|\.gitignore)$/.test(file) || file.startsWith('.storybook/');

export const readConfig = (root, ref) => {
  const shown = git(root, 'show', `${ref}:protolane.config.json`);
  if (shown.status !== 0) return undefined;
  try {
    return JSON.parse(shown.stdout);
  } catch {
    return undefined;
  }
};

export const older = (a, b) => {
  const [x, y] = [a, b].map((v) => String(v ?? '0').split('.').map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0);
  return false;
};

export function kitPaths(root, from, base) {
  const config = readConfig(root, from);
  if (!config) return [];
  const createdLibrary = !config.components.startsWith('node_modules/') && git(root, 'cat-file', '-e', `${base}:${config.components}`).status !== 0;
  const changed = new Set(lines(git(root, 'diff', '--name-only', '--no-renames', `${base}...${from}`).stdout));
  const library = (file) => createdLibrary && (file.startsWith(`${config.components}/`) || file === config.tokens);
  return lines(git(root, 'ls-tree', '-r', '--name-only', from).stdout).filter(
    (file) => file !== workflow && (kitFile(config, file) || (changed.has(file) && (wiringFile(file) || library(file)))),
  );
}

export function copyKit(root, from, base) {
  const files = kitPaths(root, from, base);
  if (!files.length) return files;
  const copied = git(root, 'checkout', from, '--', ...files);
  if (copied.status !== 0) throw new Error(copied.stderr.trim());
  const config = readConfig(root, from);
  spawnSync(process.execPath, ['scripts/protolane/ledger.mjs'], { cwd: root, encoding: 'utf8' });
  git(root, 'add', '--', `${config.prototype}/ledger.json`);
  return files;
}

export function findKit(root, refs) {
  return refs
    .map((ref) => ({ ref, version: readConfig(root, ref)?.kit, date: Number(git(root, 'log', '-1', '--format=%ct', ref).stdout.trim() || 0) }))
    .filter((k) => k.version)
    .sort((a, b) => (older(a.version, b.version) ? 1 : older(b.version, a.version) ? -1 : b.date - a.date))[0];
}
