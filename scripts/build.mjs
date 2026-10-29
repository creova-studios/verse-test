import { cp, mkdir, rm } from 'node:fs/promises';

const files = ['index.html', 'field-notes.html', 'creator-brief.html', 'styles.css', 'script.js'];

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await Promise.all(files.map((file) => cp(file, `dist/${file}`)));
await cp('assets', 'dist/assets', { recursive: true });
await cp('public', 'dist', { recursive: true });

console.log('Built public site in dist/');
