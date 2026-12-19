import { readdir, readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
await cp('index.html', 'dist/index.html');
for (const file of await readdir('src')) {
  if (!file.endsWith('.ts')) continue;
  const source = await readFile('src/' + file, 'utf8');
  await writeFile('dist/' + file.replace(/\.ts$/, '.js'), stripTypeScriptTypes(source, { mode: 'strip' }));
}
console.log('Built static site in dist/');
