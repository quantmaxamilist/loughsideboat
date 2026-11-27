// Adds the owner's on-the-water photos (sent by WhatsApp, 26 Nov 2026) to public/img with the same shared grade as
// scripts/photos.py (gentle contrast, slight saturation trim, cooler shadows) and records them in src/data/photos.json.
// Originals live in _src/img/water (not in git). Run from the project root: node scripts/add-photos.mjs
import sharp from 'sharp';
import fs from 'node:fs';

const SRC = '_src/img/water', OUT = 'public/img', MANIFEST = 'src/data/photos.json';
const P = {
  'cruiser-trees': 'p24.jpg',  // Boats for Sale top picture
  'cruiser-dusk': 'p14.jpg',   // Services top picture
  'slipway': 'p22.jpg',        // Trailers top picture
  'cruiser-jetty': 'p30.jpg',  // Services: detailing
  'bowrider': 'p31.jpg',       // Services: servicing
  'cruiser-bow': 'p12.jpg',    // propeller: Boats for Sale
  'ski-yellow': 'p02.jpg',     // propeller: Brokerage
  'cuddy': 'p11.jpg',          // propeller: Detailing
  'wake': 'p04.jpg',           // propeller: Servicing
  // homepage gallery (the slipway photo above is in it too)
  'gal-p01': 'p01.jpg', 'gal-p03': 'p03.jpg', 'gal-p05': 'p05.jpg', 'gal-p06': 'p06.jpg', 'gal-p07': 'p07.jpg',
  'gal-p10': 'p10.jpg', 'gal-p13': 'p13.jpg', 'gal-p16': 'p16.jpg', 'gal-p17': 'p17.jpg', 'gal-p18': 'p18.jpg',
  'gal-p20': 'p20.jpg', 'gal-p21': 'p21.jpg', 'gal-p23': 'p23.jpg', 'gal-p25': 'p25.jpg', 'gal-p26': 'p26.jpg',
  'gal-p27': 'p27.jpg',
};
// Only (re)build the keys named on the command line, if any: node scripts/add-photos.mjs gal-p01 gal-p03 …
const only = process.argv.slice(2);

const man = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
for (const [key, file] of Object.entries(P)) {
  if (only.length && !only.includes(key)) continue;
  const base = sharp(`${SRC}/${file}`).rotate();
  const { width: W, height: H } = await base.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info);
  const { channels } = await base.clone().stats();
  const mean = (channels[0].mean + channels[1].mean + channels[2].mean) / 3;
  // contrast 1.06 around the mean, then cool the shadows (blue up, red down, fading to nothing in the highlights)
  const graded = await base.clone()
    .linear(1.06, -0.06 * mean)
    .modulate({ saturation: 0.94 })
    .linear([1 + 5 / 255, 1, 1 - 10 / 255], [-5, 0, 10])
    .toColourspace('srgb').png().toBuffer();
  const widths = [...new Set([...[480, 960, 1440].filter((w) => w < W), W])].sort((a, b) => a - b);
  for (const w of widths) await sharp(graded).resize(w).webp({ quality: 80 }).toFile(`${OUT}/${key}-${w}.webp`);
  man[key] = { w: W, h: H, widths, src: `water/${file}` };
  console.log(key, W, H, widths.join(','));
}
fs.writeFileSync(MANIFEST, JSON.stringify(man, null, 1));
