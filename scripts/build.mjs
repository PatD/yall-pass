import { readdir, readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { stripTypeScriptTypes } from 'node:module';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  HOME_TITLE,
  HOME_DESCRIPTION,
  headTags,
  homeStructuredData,
  homeFallback,
  staticPages,
  robotsTxt,
  sitemapXml,
  notFoundPage,
  setUpdated
} from './seo.mjs';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
for (const file of await readdir('src')) {
  if (!file.endsWith('.ts')) continue;
  const source = await readFile('src/' + file, 'utf8');
  await writeFile('dist/' + file.replace(/\.ts$/, '.js'), stripTypeScriptTypes(source, { mode: 'strip' }));
}
// Search engine content: the home page's head tags and fallback text, static
// study pages built from the question bank, robots.txt and the sitemap.
// The date study content last changed, from git. Without git history (a
// plain download), the build date is used instead.
try {
  setUpdated(
    execFileSync('git', ['log', '-1', '--format=%cs', '--', 'src', 'public/signs', 'scripts/seo.mjs'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()
  );
} catch {}
const bank = await import(pathToFileURL('dist/bank.js').href);
const home = (await readFile('index.html', 'utf8'))
  .replace(
    /<!-- SEO_HEAD:.*?-->/,
    () => headTags({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: '/' }) + '\n' + homeStructuredData()
  )
  .replace(/<!-- SEO_FALLBACK:.*?-->/, () => homeFallback(bank));
await writeFile('dist/index.html', home);
const pages = staticPages(bank);
for (const page of pages) {
  await mkdir('dist' + page.path, { recursive: true });
  await writeFile('dist' + page.path + 'index.html', page.html);
}
await writeFile('dist/404.html', notFoundPage());
await writeFile('dist/robots.txt', robotsTxt());
await writeFile('dist/sitemap.xml', sitemapXml(['/', ...pages.map(page => page.path)]));
// Service worker: precache every built file and version the cache by content.
const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => (entry.parentPath + '/' + entry.name).slice('dist/'.length))
  .filter(path => path !== 'sw.js')
  .sort();
const hash = createHash('sha256');
for (const path of files) hash.update(path + '\0').update(await readFile('dist/' + path));
// Folder pages are also cached under their folder address, which is the URL
// people visit.
const folders = files
  .filter(path => path.endsWith('/index.html'))
  .map(path => './' + path.slice(0, -'index.html'.length));
const precache = ['./', ...folders, ...files.map(path => './' + path)];
const worker = await readFile('public/sw.js', 'utf8');
await writeFile(
  'dist/sw.js',
  worker
    .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
    .replace('__PRECACHE__', JSON.stringify(precache))
);
console.log('Built static site in dist/ (' + precache.length + ' files precached)');
