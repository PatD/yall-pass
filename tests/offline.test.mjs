import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const worker = readFileSync(new URL('sw.js', dist), 'utf8');
const precache = JSON.parse(worker.match(/const PRECACHE = (\[.*\]);/)[1]);
const version = worker.match(/const VERSION = "([0-9a-f]{12})";/)?.[1];

test('service worker precaches every built file, including sign images', () => {
  assert.ok(version, 'build stamps a cache version');
  const built = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => './' + (entry.parentPath + '/' + entry.name).slice(dist.pathname.length).replace(/^\/+/, ''))
    .filter(path => path !== './sw.js');
  for (const path of built) assert.ok(precache.includes(path), path + ' is precached');
  for (const path of precache)
    assert.ok(existsSync(new URL(path.endsWith('/') ? path + 'index.html' : path, dist)), path + ' exists');
  for (const path of built.filter(path => path.endsWith('/index.html')))
    assert.ok(precache.includes(path.slice(0, -'index.html'.length)), path + ' is cached under its folder address');
  assert.ok(precache.filter(path => path.startsWith('./signs/')).length >= 30);
});

test('manifest is installable and its icons exist', () => {
  const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', dist), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.name && manifest.start_url);
  const sizes = manifest.icons.map(icon => icon.sizes);
  assert.ok(sizes.includes('192x192') && sizes.includes('512x512'));
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));
  for (const icon of manifest.icons) assert.ok(existsSync(new URL(icon.src, dist)), icon.src + ' exists');
  const html = readFileSync(new URL('index.html', dist), 'utf8');
  assert.match(html, /rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(html, /src="\.\/register-sw\.js"/);
});
