import { readdir, readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { createHash } from 'node:crypto';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
await cp('index.html', 'dist/index.html');
for (const file of await readdir('src')) {
  if (!file.endsWith('.ts')) continue;
  const source = await readFile('src/' + file, 'utf8');
  await writeFile('dist/' + file.replace(/\.ts$/, '.js'), stripTypeScriptTypes(source, { mode: 'strip' }));
}
// Service worker: precache every built file and version the cache by content.
const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => (entry.parentPath + '/' + entry.name).slice('dist/'.length))
  .filter(path => path !== 'sw.js')
  .sort();
const hash = createHash('sha256');
for (const path of files) hash.update(path + '\0').update(await readFile('dist/' + path));
const precache = ['./', ...files.map(path => './' + path)];
const worker = await readFile('public/sw.js', 'utf8');
await writeFile('dist/sw.js', worker.replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12))).replace('__PRECACHE__', JSON.stringify(precache)));
console.log('Built static site in dist/ (' + precache.length + ' files precached)');
