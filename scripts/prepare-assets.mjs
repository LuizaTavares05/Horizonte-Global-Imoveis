import { readFile, mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

await mkdir('public/images', { recursive: true });
await mkdir('.qa', { recursive: true });
const source = await readFile('design/casa_serra.svg', 'utf8');
const embedded = source.match(/data:image\/png;base64,([^"']+)/)?.[1];
if (!embedded) throw new Error('Imagem PNG não encontrada no SVG original.');
const png = Buffer.from(embedded, 'base64');
await sharp(png).resize({ width: 1672, withoutEnlargement: true }).webp({ quality: 78, effort: 6 }).toFile('public/images/casa-serra-1672.webp');
// A PNG preview supports inspection without modifying the supplied SVG.
await writeFile('.qa/casa-serra-preview.png', png);
console.log('Imagem da intro preparada; original preservado em design/.');
