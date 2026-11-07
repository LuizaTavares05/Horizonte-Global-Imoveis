import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const [source, tokens] = await Promise.all([
  readFile(new URL('public/brand/logo-horizonte-global-fundo-escuro.svg', root), 'utf8'),
  readFile(new URL('src/styles/tokens.css', root), 'utf8'),
]);

// Preserve the official symbol's path, transform and gradient without redrawing it.
const definitions = source.match(/<defs[\s\S]*?<\/defs>/)?.[0];
const symbol = [...source.matchAll(/<path\b[^>]*>/g)]
  .map(match => match[0]).find(path => path.includes('fill="url(#gold)"'));
const wine = tokens.match(/--color-background-primary:\s*(#[\da-f]{6})\s*;/i)?.[1];
if (!definitions || !symbol || !wine) throw new Error('Símbolo oficial ou token vinho não encontrado.');

const original = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2720 1814">${definitions}${symbol}</svg>`;
const { info } = await sharp(Buffer.from(original)).trim().png().toBuffer({ resolveWithObject: true });
const scale = 54 / info.width;
const top = (64 - info.height * scale) / 2;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-labelledby="favicon-title">
  <title id="favicon-title">Horizonte Global Imóveis</title>
  ${definitions}
  <circle cx="32" cy="32" r="32" fill="${wine}"/>
  <g transform="translate(5 ${top}) scale(${scale}) translate(${info.trimOffsetLeft} ${info.trimOffsetTop})">${symbol}</g>
</svg>
`;

await writeFile(new URL('src/app/icon.svg', root), svg);

// ICO supports PNG entries, so no additional encoder dependency is needed.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(size => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer()));
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
images.forEach((image, index) => {
  const entry = 6 + index * 16;
  directory[entry] = sizes[index];
  directory[entry + 1] = sizes[index];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(image.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
await writeFile(new URL('src/app/favicon.ico', root), Buffer.concat([directory, ...images]));
console.log(`Favicon circular gerado em ${fileURLToPath(new URL('src/app/', root))}.`);
