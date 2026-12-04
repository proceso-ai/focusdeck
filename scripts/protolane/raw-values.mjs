// Raw colours and arbitrary sizes, the values design tokens replace. Reads no config, so adopt can count them in a repo
// that has no kit yet; the design rules (design-rules.mjs) and audit use the same patterns.
const palette = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const colourUtilities = 'bg|text|border(?:-[xytrbl])?|ring|ring-offset|outline|fill|stroke|from|via|to|divide|decoration|accent|caret|shadow|placeholder';

export const rawPatterns = [
  { kind: 'colour', re: /(?<![&\w])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g },
  { kind: 'colour', re: /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/g },
  { kind: 'colour', re: new RegExp(`\\b(?:${colourUtilities})-(?:(?:${palette})-\\d{2,3}|white|black)\\b`, 'g') },
  { kind: 'size', re: /\b[a-z][\w-]*-\[[^\]\s]*\d[^\]\s]*\]/g },
  { kind: 'size', re: /\b\d*\.?\d+(?:px|rem|em|pt|vh|vw)\b/g },
];

export function firstMatches(text, patterns) {
  const kept = [];
  for (const pattern of patterns) {
    for (const m of text.matchAll(pattern.re)) {
      const [at, end] = [m.index, m.index + m[0].length];
      if (!kept.some((k) => at < k.end && k.at < end)) kept.push({ ...pattern, at, end, match: m[0] });
    }
  }
  return kept.sort((a, b) => a.at - b.at).map((k) => ({ ...k, line: text.slice(0, k.at).split('\n').length }));
}

export function rawValue(match, rest) {
  if (match.endsWith('(')) return (rest.match(/^[^)]*\)/)?.[0] ?? match).replace(/\s+/g, ' ').toLowerCase();
  const arbitrary = match.match(/\[([^\]]+)\]$/);
  if (arbitrary) return arbitrary[1].toLowerCase();
  return match.match(/-([a-z]+-\d{2,3}|white|black)$/)?.[1] ?? match.toLowerCase();
}

export const rawValues = (text) => firstMatches(text, rawPatterns).map(({ kind, line, at, match }) => ({ kind, line, value: rawValue(match, text.slice(at)) }));
