import { readFile, mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

await mkdir('public/images', { recursive: true });
await mkdir('public/brand', { recursive: true });
await mkdir('.qa', { recursive: true });
const source = await readFile('design/casa_serra.svg', 'utf8');
const embedded = source.match(/data:image\/png;base64,([^"']+)/)?.[1];
if (!embedded) throw new Error('Imagem PNG não encontrada no SVG original.');
const png = Buffer.from(embedded, 'base64');
for (const width of [640, 960, 1672]) {
  await sharp(png).resize({ width, withoutEnlargement: true }).webp({ quality: 85 }).toFile(`public/images/casa-serra-${width}.webp`);
}
// A PNG preview supports inspection without modifying the supplied SVG.
await writeFile('.qa/casa-serra-preview.png', png);
// Official transparent logos are maintained in public/brand; do not replace them
// with the earlier design references when preparing the photographic assets.
console.log('Assets preparados; originais preservados em design/.');
