// Rules shared by the edit-time hook (edit-guard.mjs) and the CI checks (checks.mjs); scopes come from
// protolane.config.json. docs/protolane/engineers.md → "Checks" says what each one refuses and why.
import { posix } from 'node:path';
import { config } from './config.mjs';
import { firstMatches, rawPatterns } from './raw-values.mjs';

export const tokensFile = config.tokens;
export const inDesignScope = (file) => new RegExp(config.designScope).test(file) && file !== tokensFile;
export const inProductCode = (file) => new RegExp(config.productCode).test(file) && !/(^|\/)instrumentation(-client)?\.ts$/.test(file);

const useToken = `use a design token such as ${config.tokenExamples.colour} (${tokensFile})`;
const useScale = `use the spacing scale or a token, such as ${config.tokenExamples.size} (${tokensFile})`;
const rules = rawPatterns.map(({ kind, re }) => (kind === 'colour' ? { rule: 'raw colour', fix: useToken, re } : { rule: 'arbitrary size', fix: useScale, re }));

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

function deprecatedImports({ name, from, use }) {
  const named = new RegExp(`import\\s+(?:type\\s+)?\\{[^}]*\\b${escape(name)}\\b[^}]*\\}\\s*from\\s*['"]${escape(from)}['"]`, 'g');
  const direct = new RegExp(`from\\s*['"][^'"]*/${escape(name)}['"]`, 'g');
  return [named, direct].map((re) => ({ rule: 'deprecated component', fix: `${name} is deprecated; use ${use}`, re }));
}

export function violations(text, deprecated = []) {
  return firstMatches(text, [...deprecated.flatMap(deprecatedImports), ...rules]).map(({ line, rule, fix, match }) => ({ line, rule, fix, match }));
}

const quarantined = new RegExp(`^/?(${escape(config.prototype)}|${escape(posix.basename(config.prototype))})(/|$)`);

export function prototypeImports(file, text) {
  const specifiers = text.matchAll(/(?:\bfrom|\bimport|\brequire|\bglob)\s*\(?\s*['"]([^'"]+)['"]/g);
  return [...specifiers]
    .map((m) => ({ line: text.slice(0, m.index).split('\n').length, specifier: m[1] }))
    .filter(({ specifier }) => quarantined.test(specifier.startsWith('.') ? posix.join(posix.dirname(file), specifier) : specifier));
}

export const codeowners = (text) =>
  text
    .split('\n')
    .map((line) => line.replace(/#.*/, '').trim())
    .filter(Boolean)
    .map((line) => line.split(/\s+/)[0]);

function ownerPattern(pattern) {
  const anchored = pattern.startsWith('/') || pattern.replace(/\/$/, '').includes('/');
  const body = escape(pattern.replace(/^\//, ''))
    .replace(/\\\*\\\*/g, '.*')
    .replace(/\\\*/g, '[^/]*');
  return new RegExp(`${anchored ? '^' : '(^|/)'}${body}${pattern.endsWith('/') ? '' : '(/|$)'}`);
}

export const protectedBy = (file, patterns) => patterns.find((p) => ownerPattern(p).test(file));
