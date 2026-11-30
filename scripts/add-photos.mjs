// Adds the owner's photos (sent by WhatsApp, 26 and 29 Nov 2026) to public/img with the same shared grade as
// scripts/photos.py (gentle contrast, slight saturation trim, cooler shadows) and records them in src/data/photos.json.
// Gallery photos also get the Loughside logo watermark (the owner asked for it, 29 Nov), placed inside the part of
// the photo its gallery tile shows, so the crop never cuts it off.
// Originals live in _src/img/water (not in git). Run from the project root: node scripts/add-photos.mjs [keys…]
import sharp from 'sharp';
import fs from 'node:fs';

const SRC = '_src/img/water', OUT = 'public/img', MANIFEST = 'src/data/photos.json';
const MARK = 'scripts/assets/loughside-watermark.png';
// tile shapes in the homepage gallery: square, or `wide` (two columns ≈ 2:1); `pos` matches the tile's crop
const sq = (pos = '50% 50%') => ({ ratio: 1, pos }), wide = (pos = '50% 50%') => ({ ratio: 2, pos });
const P = {
  'bayliner': 'bayliner-full.webp',  // homepage top picture (full-size original from the owner, 30 Nov; replaced the screenshot crop)
  'truck-trailer': 'truck-trailer.webp', // Trailers top picture
  'cruiser-trees': 'p24.jpg',        // Boats for Sale top picture
  'cruiser-dusk': 'p14.jpg',         // Services top picture
  'wakeboat': 'p25.jpg',             // Services: detailing (his choice, 30 Nov; un-watermarked copy of gal-p25)
  'cruiser-bow': 'p12.jpg',          // propeller: Boats for Sale
  'ski-yellow': 'p02.jpg',           // propeller: Brokerage
  'cuddy': 'p11.jpg',                // propeller: Detailing; also Services: servicing (his choice, 30 Nov)
  'wake': 'p04.jpg',                 // propeller: Servicing
  'gal-p16': 'p16.jpg',              // homepage "Why sell" photo (it was a gallery photo first, hence the key)
  'brokerage-yellow': 'p13.jpg',     // Brokerage top picture (his choice, 30 Nov; un-watermarked copy of gal-p13)
  'malibu': 'p26.jpg',               // Brokerage "Why choose Loughside" photo (his choice, 30 Nov)
  // homepage gallery — watermarked
  'gal-p17': { file: 'p17.jpg', wm: wide('50% 46%') },
  'gal-p03': { file: 'p03.jpg', wm: sq('50% 44%') },
  'gal-p10': { file: 'p10.jpg', wm: sq() },
  'gal-p01': { file: 'p01.jpg', wm: sq() },
  'gal-p13': { file: 'p13.jpg', wm: wide('50% 58%') },
  'gal-p18': { file: 'p18.jpg', wm: sq('58% 50%') },
  'gal-p20': { file: 'p20.jpg', wm: sq() },
  'slipway': { file: 'p22.jpg', wm: sq('55% 40%') },
  'gal-p26': { file: 'p26.jpg', wm: wide() },
  'gal-p27': { file: 'p27.jpg', wm: sq() },
  'gal-p05': { file: 'p05.jpg', wm: sq() },
  'gal-p07': { file: 'p07.jpg', wm: sq() },
  'gal-p21': { file: 'p21.jpg', wm: sq() },
  'gal-p25': { file: 'p25.jpg', wm: sq('50% 40%') },
  'gal-p06': { file: 'p06.jpg', wm: sq() },
  'gal-p23': { file: 'p23.jpg', wm: wide('50% 60%') },
};
// Only (re)build the keys named on the command line, if any: node scripts/add-photos.mjs gal-p01 gal-p03 …
const only = process.argv.slice(2);

// Logo bottom-right of the visible crop: 24% of its width (max 26% of its height), inset 3.5%, 85% opacity,
// soft navy shadow — the same look as the CRM's listing watermark.
async function stamp(img, w, h, { ratio, pos }) {
  const [px, py] = pos.split(' ').map((v) => parseFloat(v) / 100);
  const cropW = Math.min(w, h * ratio), cropH = Math.min(h, w / ratio);
  const left = (w - cropW) * px, top = (h - cropH) * py;
  const meta = await sharp(MARK).metadata();
  let mw = cropW * 0.24, mh = mw * (meta.height / meta.width);
  if (mh > cropH * 0.26) { mh = cropH * 0.26; mw = mh * (meta.width / meta.height); }
  mw = Math.round(mw); mh = Math.round(mh);
  const inset = cropW * 0.035, blur = Math.max(4, cropW * 0.009), offY = Math.max(1, cropW * 0.002), pad = Math.ceil(blur * 2.5);
  const mark = await sharp(MARK).resize(mw, mh, { fit: 'fill' }).ensureAlpha().png().toBuffer();
  const solid = (r, g, b, alpha) => ({ create: { width: mw, height: mh, channels: 4, background: { r, g, b, alpha } } });
  const faded = await sharp(mark).composite([{ input: solid(255, 255, 255, 0.85), blend: 'dest-in' }]).png().toBuffer();
  const sil = await sharp(solid(7, 19, 38, 0.68)).composite([{ input: mark, blend: 'dest-in' }]).png().toBuffer();
  const shadow = await sharp(await sharp(sil).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 7, g: 19, b: 38, alpha: 0 } }).png().toBuffer()).blur(blur / 2).png().toBuffer();
  const x = Math.round(left + cropW - inset - mw), y = Math.round(top + cropH - inset - mh);
  return sharp(img).composite([{ input: shadow, left: x - pad, top: Math.round(y - pad + offY) }, { input: faded, left: x, top: y }]);
}

const man = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
for (const [key, spec] of Object.entries(P)) {
  if (only.length && !only.includes(key)) continue;
  const { file, wm } = typeof spec === 'string' ? { file: spec } : spec;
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
  for (const w of widths) {
    const h = Math.round((H * w) / W);
    const sized = await sharp(graded).resize(w, h).png().toBuffer();
    await (wm ? await stamp(sized, w, h, wm) : sharp(sized)).webp({ quality: 80 }).toFile(`${OUT}/${key}-${w}.webp`);
  }
  man[key] = { w: W, h: H, widths, src: `water/${file}`, ...(wm ? { wm: true } : {}) };
  console.log(key, W, H, widths.join(','), wm ? 'watermarked' : '');
}
fs.writeFileSync(MANIFEST, JSON.stringify(man, null, 1));
