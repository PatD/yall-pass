import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Design tokens marked "text" in public/styles.css must pass WCAG AA (4.5:1)
// on both page backgrounds, so any screen that uses them passes too.
const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
const token = name => css.match(new RegExp('--' + name + ':\\s*(#[0-9a-f]{6})', 'i'))?.[1];
const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const textTokens = [...css.matchAll(/--([a-z-]+):\s*#[0-9a-f]{6};\s*\/\*\s*text/gi)].map(m => m[1]);

test('every text color token passes 4.5:1 on white and the page background', () => {
  assert.ok(textTokens.length >= 4, 'expected text tokens to be marked in styles.css');
  for (const name of textTokens) {
    for (const bg of ['#ffffff', token('bg')]) {
      const ratio = contrast(token(name), bg);
      assert.ok(ratio >= 4.5, `--${name} is ${ratio.toFixed(2)}:1 on ${bg}`);
    }
  }
});

test('no font size is smaller than 12px', () => {
  for (const [, size] of css.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)) {
    assert.ok(Number(size) >= 12, `font-size ${size}px is below 12px`);
  }
});
