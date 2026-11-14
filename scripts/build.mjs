import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { injectSiteMetadata, metadataPages } from './site-metadata.mjs';

const files = ['styles.css', 'script.js'];

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await Promise.all(files.map((file) => cp(file, `dist/${file}`)));
await Promise.all(metadataPages.map(async (file) => {
  const html = await readFile(file, 'utf8');
  await writeFile(`dist/${file}`, injectSiteMetadata(html, file));
}));
await cp('assets', 'dist/assets', { recursive: true });
await cp('public', 'dist', { recursive: true });

console.log('Built public site in dist/');
