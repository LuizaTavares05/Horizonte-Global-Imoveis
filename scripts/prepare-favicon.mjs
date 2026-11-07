import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
// Use the supplied favicon unchanged; metadata references this SVG directly.
// This optional script only prepares an ICO fallback when explicitly executed.
const svg = await readFile(new URL('public/brand/simbolo-horizonte-vinho.svg', root), 'utf8');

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
console.log(`Fallback ICO do novo favicon gerado em ${fileURLToPath(new URL('src/app/', root))}.`);
