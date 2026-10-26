import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const architecture = await readFile(new URL('../docs/brand/architecture.md', import.meta.url), 'utf8');

test('preview states the incubating status without commerce', () => {
  assert.match(html, /In development/i);
  assert.match(html, /Release unannounced/i);
  assert.match(html, /No commerce/i);
  assert.doesNotMatch(html, /add to cart|checkout|pre-?order|buy now|launching on|countdown/i);
});

test('page has semantic structure and accessible navigation', () => {
  for (const element of ['header', 'nav', 'main', 'section', 'footer']) {
    assert.match(html, new RegExp(`<${element}[\\s>]`, 'i'));
  }
  assert.match(html, /aria-controls="site-nav"/);
  assert.match(html, /<h1[\s>]/i);
  assert.match(html, /<title>[^<]+<\/title>/i);
});

test('interaction styling respects keyboard and motion preferences', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /min-height:\s*44px/);
});

test('brand architecture preserves the public evidence boundary', () => {
  assert.match(architecture, /endorsed lifestyle imprint/i);
  assert.match(architecture, /Internal only unless separately cleared/i);
  assert.match(architecture, /No release date or commerce promise/i);
});
