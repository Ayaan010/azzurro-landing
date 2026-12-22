// Builds responsive WebP variants from assets-src/ into public/img/ and writes src/lib/images.json
// (intrinsic sizes + available widths) so <Img> can emit srcset and width/height without layout shift.
import sharp from 'sharp';
import { readdir, writeFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';

const SRC = 'assets-src';
const OUT = 'public/img';
const WIDTHS = [480, 800, 1200, 1600, 1920];
const manifest = {};

for (const file of (await readdir(SRC)).filter((f) => /\.(webp|jpe?g|png)$/i.test(f)).sort()) {
  const name = basename(file, extname(file));
  const img = sharp(`${SRC}/${file}`);
  const { width, height } = await img.metadata();
  const widths = WIDTHS.filter((w) => w <= width);
  await Promise.all(
    widths.map((w) => img.clone().resize({ width: w }).webp({ quality: 70, effort: 5 }).toFile(`${OUT}/${name}-${w}.webp`)),
  );
  manifest[name] = { w: width, h: height, widths };
  console.log(name, `${width}x${height}`, widths.join(','));
}
await writeFile('src/lib/images.json', JSON.stringify(manifest, null, 2) + '\n');
