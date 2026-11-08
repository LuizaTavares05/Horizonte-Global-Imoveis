import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const source = process.argv[2];
if (!source) throw new Error('Informe o caminho da foto original: node scripts/prepare-team-image.mjs <arquivo>');

await mkdir('public/images', { recursive: true });
await sharp(resolve(source))
  .rotate().resize({ width: 720, withoutEnlargement: true })
  .webp({ quality: 80, effort: 6 }).toFile('public/images/equipe-horizonte-global.webp');
console.log('Foto da equipe preparada em public/images/equipe-horizonte-global.webp.');
