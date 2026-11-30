import { execSync } from 'node:child_process';

export type ModeInput = { command: 'serve' | 'build'; env: Record<string, string | undefined>; branch?: string };

export function branchOf(env: ModeInput['env']): string {
  const fromHost = env.GITHUB_HEAD_REF || env.GITHUB_REF_NAME || env.VERCEL_GIT_COMMIT_REF;
  if (fromHost) return fromHost;
  try {
    return execSync('git branch --show-current', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

export function prototypeMode({ command, env, branch = branchOf(env) }: ModeInput): boolean {
  if (env.VERCEL_ENV === 'production') return false;
  if (env.PROTOTYPE === 'on' || env.PROTOTYPE === 'off') return env.PROTOTYPE === 'on';
  return branch.startsWith('design/') && (command === 'serve' || env.VERCEL_ENV === 'preview');
}

export const featureName = (branch: string) => branch.split('/').pop() || branch;
