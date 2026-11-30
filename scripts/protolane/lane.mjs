// The designer marker is a design/ branch, and nothing else (DECISIONS.md → Phase 11). In GitHub Actions the branch
// comes from GITHUB_HEAD_REF (pull requests) or GITHUB_REF_NAME (pushes); elsewhere from git.
import { spawnSync } from 'node:child_process';

export const designPrefix = 'design/';

export function branch(cwd) {
  const fromCi = process.env.GITHUB_ACTIONS && (process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME);
  return fromCi || (spawnSync('git', ['branch', '--show-current'], { cwd, encoding: 'utf8' }).stdout ?? '').trim();
}

export const designer = (cwd) => branch(cwd).startsWith(designPrefix);
