import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

await mkdir('public/images/properties', { recursive: true });
const photos = [
  ['casa-jardim', 'photo-1600596542815-ffad4c1539a9'],
  ['casa-contemporanea', 'photo-1600607687920-4e2a09cf159d'],
  ['casa-refugio', 'photo-1613977257363-707ba9348227'],
  ['interior', 'photo-1600210492486-724fe5c67fb0'],
];
for (const [name, photo] of photos) {
  const url = `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1600&q=85`;
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Imagem ${name}: HTTP ${response.status}`);
  const source = Buffer.from(await response.arrayBuffer());
  for (const width of [640, 1200]) {
    await sharp(source).resize({ width, withoutEnlargement: true }).webp({ quality: 83 }).toFile(`public/images/properties/${name}-${width}.webp`);
  }
  console.log(`Preparada: ${name} (fotografia ilustrativa Unsplash)`);
}
await writeFile('public/images/properties/credits.json', JSON.stringify(photos.map(([name, photo]) => ({ file: name, provider: 'Unsplash', imageSource: `https://images.unsplash.com/${photo}`, usage: 'Imagem ilustrativa de imóvel fictício, sem associação a uma oferta real.' })), null, 2));
