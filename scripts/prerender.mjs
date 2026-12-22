// Puts the server-rendered page into dist/index.html so content paints before any JavaScript runs.
import { readFile, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const { render } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href);
const file = 'dist/index.html';
const html = await readFile(file, 'utf8');
if (!html.includes('<!--app-->')) throw new Error('dist/index.html is missing the <!--app--> placeholder');
await writeFile(file, html.replace('<!--app-->', render()));
await rm('dist-ssr', { recursive: true, force: true });
console.log('prerendered dist/index.html');
