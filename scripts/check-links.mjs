// Checks every external link in the built site (handbook, NCDMV and other
// source links) and exits with an error if any are broken. Run after
// "npm run build": node scripts/check-links.mjs
// The weekly "Link check" workflow runs it and opens an issue on failure.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Links come from the generated pages and from the question bank itself, so
// links the app builds at runtime are covered too.
const load = file => import(pathToFileURL('dist/' + file).href);
const { BANK, HANDBOOK } = await load('bank.js');
const { extraReferences } = await load('references.js');
const found = [HANDBOOK, ...BANK.flatMap(q => extraReferences(q).map(r => r.url))];
for (const file of (await readdir('dist', { recursive: true })).filter(f => f.endsWith('.html'))) {
  const text = await readFile('dist/' + file, 'utf8');
  found.push(...[...text.matchAll(/https:\/\/[^\s"'<>]+/g)].map(m => m[0]));
}
const urls = new Set();
for (const url of found) {
  const clean = url.replace(/[#].*$/, '').replace(/[.,;]+$/, '');
  // Skip the site's own address, XML namespaces and schema.org identifiers.
  if (/netlify\.app$|sitemaps\.org$|schema\.org$|w3\.org$/.test(new URL(clean).hostname)) continue;
  urls.add(clean);
}

async function check(url) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; YallPassLinkCheck/1.0)' },
        signal: AbortSignal.timeout(20000)
      });
      if (res.ok) return { url, ok: true };
      // Some government sites refuse automated requests; report these
      // separately instead of calling them broken.
      if (res.status === 403 || res.status === 429)
        return { url, ok: true, note: 'HTTP ' + res.status + ' (not verified)' };
      if (attempt === 2) return { url, ok: false, note: 'HTTP ' + res.status };
    } catch (error) {
      if (attempt === 2) return { url, ok: false, note: error.cause?.code || error.name };
    }
    await new Promise(r => setTimeout(r, 3000));
  }
}

const results = [];
for (const url of [...urls].sort()) results.push(await check(url));
const broken = results.filter(r => !r.ok);
const unverified = results.filter(r => r.ok && r.note);
const report =
  'Checked ' +
  results.length +
  ' external links.\n\n' +
  (broken.length ? '## Broken\n\n' + broken.map(r => '- ' + r.url + ' (' + r.note + ')').join('\n') + '\n\n' : '') +
  (unverified.length
    ? '## Could not verify\n\n' + unverified.map(r => '- ' + r.url + ' (' + r.note + ')').join('\n') + '\n'
    : '');
console.log(report);
await writeFile('link-report.md', report);
process.exit(broken.length ? 1 : 0);
