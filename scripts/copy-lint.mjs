#!/usr/bin/env node
/**
 * Fails when UI copy in app/ or components/ uses a banned word,
 * an em dash, or an exclamation mark inside a string literal.
 */
import fs from 'node:fs';
import path from 'node:path';

const roots = ['app', 'components'];
const banned = [
  ['journey', /\bjourney\b/i],
  ['unlock', /\bunlock\b/i],
  ['elevate', /\belevate\b/i],
  ['deepen', /\bdeepen\b/i],
  ['empower', /\bempower\b/i],
  ['seamless', /\bseamless\b/i],
  ['curated', /\bcurated\b/i],
  ['magic', /\bmagic\b/i],
  ['your love story', /your love story/i],
  ['level up', /level up/i],
  ['connection', /\bconnection\b/i],
];

const allow = [
  'Check your connection and try again.',
];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(tsx|ts|jsx|js)$/.test(entry.name)) out.push(full);
  }
  return out;
}

function literals(source) {
  const found = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '/' && source[i + 1] === '/') {
      i = source.indexOf('\n', i);
      if (i < 0) break;
      continue;
    }
    if (ch === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      i = end < 0 ? source.length : end + 2;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      if (ch === "'") {
        const prev = source.slice(0, i).trimEnd().slice(-1);
        if (/[A-Za-z0-9]/.test(prev)) {
          i += 1;
          continue;
        }
      }
      const quote = ch;
      let j = i + 1;
      let value = '';
      while (j < source.length) {
        const c = source[j];
        if (c === '\\') {
          value += source[j + 1] ?? '';
          j += 2;
          continue;
        }
        if (c === quote) break;
        value += c;
        j += 1;
      }
      found.push({ value, index: i });
      i = j + 1;
      continue;
    }
    i += 1;
  }
  return found;
}

function lineOf(source, index) {
  return source.slice(0, index).split('\n').length;
}

const problems = [];
for (const file of roots.flatMap((root) => walk(root))) {
  const source = fs.readFileSync(file, 'utf8');
  for (const item of literals(source)) {
    if (allow.some((ok) => item.value.includes(ok))) continue;
    if (item.value.includes('${')) continue;
    const hits = [];
    if (item.value.includes('\u2014') || item.value.includes('\u2013')) hits.push('em dash');
    if (item.value.includes('!')) hits.push('exclamation');
    for (const [name, pattern] of banned) {
      if (pattern.test(item.value)) hits.push(name);
    }
    if (hits.length) {
      const preview = item.value.replace(/\s+/g, ' ').slice(0, 90);
      problems.push(`${file}:${lineOf(source, item.index)} ${hits.join(', ')} :: ${preview}`);
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('copy lint clean');
