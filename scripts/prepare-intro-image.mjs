import { mkdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';

const source = await readFile('public/images/casa_serra_distante.svg', 'utf8');
const embedded = source.match(/data:image\/png;base64,([^"']+)/)?.[1];
if (!embedded) throw new Error('PNG da cena distante não encontrado no SVG.');

// Use the original embedded pixels rather than the SVG's smaller declared size.
const image = Buffer.from(embedded, 'base64');
await mkdir('.qa/intro', { recursive: true });
await sharp(image).webp({ quality: 88 }).toFile('public/images/casa-serra-distante.webp');
await sharp(image).resize({ width: 1200, withoutEnlargement: true }).png().toFile('.qa/intro/source-preview.png');
const metadata = await sharp(image).metadata();
console.log(JSON.stringify({ sourceWidth: metadata.width, sourceHeight: metadata.height, output: 'public/images/casa-serra-distante.webp', originalPreserved: true }));
