import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { brotliCompressSync } from 'node:zlib';

const assets = new URL('../dist/assets/', import.meta.url);
for (const file of readdirSync(assets)) {
  if (!/\.(css|js)$/.test(file)) continue;
  const source = readFileSync(new URL(file, assets));
  writeFileSync(new URL(file + '.br', assets), brotliCompressSync(source));
}

const shell = new URL('../dist/index.html', import.meta.url);
writeFileSync(new URL('../dist/index.html.br', import.meta.url), brotliCompressSync(readFileSync(shell)));
