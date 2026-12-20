import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { CATEGORIES, STUDY_BANK } from '../dist/bank.js';
import { SITE_URL, TOPIC_SLUGS, SAMPLE_SIZE, sampleQuestions } from '../scripts/seo.mjs';

const dist = new URL('../dist/', import.meta.url);
const read = path => readFileSync(new URL(path.replace(/^\//, '').replace(/\/$/, '/index.html'), dist), 'utf8');
const sitemap = read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const fileFor = url => new URL(url).pathname.replace(/\/$/, '/index.html');
const pages = urls.map(url => ({ url, html: read(fileFor(url)) }));
const tag = (html, re) => html.match(re)?.[1];
const builtFile = path => existsSync(new URL(path.replace(/^\//, '').replace(/\/$/, '/index.html'), dist));

test('sitemap lists the home page, guides and every topic, and robots.txt points to it', () => {
  assert.equal(urls[0], SITE_URL + '/');
  assert.ok(urls.includes(SITE_URL + '/nc-road-signs/'));
  assert.ok(urls.includes(SITE_URL + '/nc-permit-test-faq/'));
  for (const category of Object.keys(CATEGORIES))
    assert.ok(urls.includes(SITE_URL + '/topics/' + TOPIC_SLUGS[category] + '/'), category);
  assert.equal(new Set(urls).size, urls.length);
  assert.match(read('robots.txt'), new RegExp('Sitemap: ' + SITE_URL + '/sitemap.xml'));
  assert.doesNotMatch(read('robots.txt'), /Disallow: \/\s/);
});

test('every page has a unique title and description, a matching canonical URL and preview tags', () => {
  const titles = new Set(),
    descriptions = new Set();
  for (const { url, html } of pages) {
    const title = tag(html, /<title>([^<]+)<\/title>/),
      description = tag(html, /<meta name="description" content="([^"]+)">/);
    assert.ok(title && title.length <= 75, url + ' title: ' + title);
    assert.ok(
      description && description.length >= 80 && description.length <= 170,
      url + ' description length ' + description?.length
    );
    titles.add(title);
    descriptions.add(description);
    assert.equal(tag(html, /<link rel="canonical" href="([^"]+)">/), url);
    assert.equal(tag(html, /<meta property="og:url" content="([^"]+)">/), url);
    assert.ok(
      html.includes('<meta property="og:title"') && html.includes('name="twitter:card" content="summary_large_image"')
    );
    const image = tag(html, /<meta property="og:image" content="([^"]+)">/);
    assert.ok(image.startsWith(SITE_URL + '/') && builtFile(new URL(image).pathname), url + ' share image exists');
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, url + ' has one h1');
  }
  assert.equal(titles.size, pages.length);
  assert.equal(descriptions.size, pages.length);
});

test('structured data is valid JSON on every page', () => {
  for (const { url, html } of pages) {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m =>
      JSON.parse(m[1])
    );
    assert.ok(blocks.length, url + ' has structured data');
    for (const data of blocks) assert.equal(data['@context'], 'https://schema.org');
  }
  const home = pages[0].html;
  assert.match(home, /"@type":"WebApplication"/);
  assert.match(read('/nc-permit-test-faq/'), /"@type":"FAQPage"/);
});

test('home page carries readable text and links inside the app container', () => {
  const html = read('index.html');
  const fallback = html.match(/<div id="app" inert>(.*?)<\/div>\s*<dialog/s)[1];
  assert.match(fallback, /<h1>NC learner's permit practice test<\/h1>/);
  assert.match(fallback, new RegExp(STUDY_BANK.length + ' questions'));
  for (const url of urls.slice(1))
    assert.ok(fallback.includes('href="' + new URL(url).pathname + '"'), url + ' linked from home');
  assert.doesNotMatch(html, /SEO_HEAD|SEO_FALLBACK/);
});

test('internal links and images on static pages point to built files', () => {
  for (const { url, html } of pages.slice(1)) {
    for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g))
      assert.ok(builtFile(path), url + ' links to missing ' + path);
  }
});

test('road signs page shows every sign with its name and meaning', () => {
  const html = read('/nc-road-signs/');
  const names = STUDY_BANK.filter(q => q.signSkill === 'name');
  assert.ok(names.length >= 30);
  for (const q of names) {
    assert.ok(html.includes('src="/signs/' + q.sign + '.png"'), q.sign + ' image');
    assert.ok(html.includes('<h2>' + q.answer.replace(/&/g, '&amp;') + '</h2>'), q.sign + ' name');
  }
});

test('topic pages show sample questions with answers from that topic', () => {
  for (const [category, slug] of Object.entries(TOPIC_SLUGS)) {
    const html = read('/topics/' + slug + '/');
    const pool = STUDY_BANK.filter(q => q.category === category);
    const sample = sampleQuestions(pool);
    assert.equal(sample.length, Math.min(SAMPLE_SIZE, pool.length));
    assert.equal(new Set(sample.map(q => q.id)).size, sample.length, category + ' sample has no repeats');
    assert.equal((html.match(/<details>/g) || []).length, sample.length);
    assert.ok(html.includes(CATEGORIES[category].name));
  }
});

test('practice test and sign test guides are built and listed with a last-changed date', () => {
  for (const path of ['/nc-permit-practice-test/', '/nc-sign-test/']) {
    assert.ok(urls.includes(SITE_URL + path), path);
    assert.match(read(path), /Based on the .+ NC Driver Handbook\. Updated /);
  }
  assert.equal((sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) || []).length, urls.length);
});

test('the 404 page links back into the site and is kept out of search', () => {
  const html = readFileSync(new URL('404.html', dist), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.match(html, /href="\/"/);
  assert.ok(!urls.some(url => url.includes('404')));
});
