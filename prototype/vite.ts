import { msw } from 'msw/vite';
import type { Plugin } from 'vite';
import { branchOf, featureName, prototypeMode, type ModeInput } from './mode.ts';

export function prototype(input: ModeInput): Plugin[] {
  const branch = branchOf(input.env);
  if (!prototypeMode({ ...input, branch })) return [];
  return [
    msw({ mode: 'worker-only' }),
    {
      name: 'prototype-mode',
      config: () => ({ define: { 'import.meta.env.VITE_PROTOTYPE_FEATURE': JSON.stringify(featureName(branch)) } }),
      transformIndexHtml: { order: 'pre', handler: (html) => html.replace('/src/main.tsx', '/prototype/main.tsx') },
    },
  ];
}
