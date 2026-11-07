import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

await mkdir('public/images', { recursive: true });
await sharp('public/WhatsApp Image 2026-11-07 at 02.38.03.jpeg')
  .rotate().resize({ width: 720, withoutEnlargement: true })
  .webp({ quality: 80, effort: 6 }).toFile('public/images/equipe-horizonte-global.webp');
console.log('Foto da equipe preparada; original preservado em public/.');
