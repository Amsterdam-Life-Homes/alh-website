// Run after adding or replacing a picture in public/:  node scripts/image-sizes.mjs
// 1. Notes the size of every picture, so the browser reserves its space.
// 2. Makes a smaller copy for phones (public/s/...) of every photo over 1000px.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SMALL = 800;
const out = {};
function svgSize(xml) {
  const tag = xml.match(/<svg[^>]*>/)[0];
  const box = tag.match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
  const n = (k) => Number(tag.match(new RegExp(`\\s${k}="([\\d.]+)(px)?"`))?.[1]);
  return { format: 'svg', width: box?.[2] || n('width'), height: box?.[3] || n('height') };
}
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : path.join(d, e.name)));
for (const file of walk('public').sort()) {
  const url = file.slice('public'.length);
  if (/^\/(s|og|fav)\//.test(url) || !/\.(webp|jpe?g|png|svg|avif)$/.test(url)) continue;
  const m = url.endsWith('.svg') ? svgSize(fs.readFileSync(file, 'utf8')) : await sharp(file).metadata();
  const small = m.format !== 'svg' && m.width > 1000 ? `/s${url.replace(/\.\w+$/, '')}.webp` : null;
  if (small) {
    fs.mkdirSync(path.dirname(`public${small}`), { recursive: true });
    await sharp(file).resize(SMALL).webp({ quality: 74 }).toFile(`public${small}`);
  }
  out[url] = small ? [m.width, m.height, small] : [Math.round(m.width), Math.round(m.height)];
}
fs.writeFileSync('src/site/imageSizes.json', `{\n${Object.entries(out).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
console.log(`${Object.keys(out).length} pictures, ${Object.values(out).filter((v) => v[2]).length} with a phone copy`);
