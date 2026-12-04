// Reads protolane.config.json, which adopt writes at the repository root; every path in it is relative to that root.
// Keys and their meaning: the adopt skill of the protolane plugin.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const root = fileURLToPath(new URL('../../', import.meta.url));
const file = join(root, 'protolane.config.json');
if (!existsSync(file)) throw new Error('protolane.config.json is missing: run adopt from the protolane plugin first.');
export const config = JSON.parse(readFileSync(file, 'utf8'));

export const appDir = join(root, config.app);
export const fromRoot = (...parts) => join(root, ...parts);
export const prototypeDir = config.prototype;
export const run = (script) => `${config.run} ${script}`;
