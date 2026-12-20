/**
 * The AXTO Museum emblem: the round "AXTO GALLERY · MUSEUM NFT" badge (owner, 8 Dec 2026: "Pake logo di foto nomor 2
 * termasuk buat favicon"). Source: worker/public/brand/lencana.png (640 × 640, transparent outside the circle).
 *   lambang(id)       the badge for the header ('h') and footer ('f') as a sized <img>, so it can never grow past its
 *                     box even before the stylesheet arrives
 *   buatIkon(...)     the badge in the sizes the pages use, plus favicon.svg, favicon.ico (16/32/48), favicon-32.png,
 *                     ikon-192/512.png and apple-touch-icon.png (logo-512.png stays: contract metadata points at it)
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SUMBER = fileURLToPath(new URL('../../worker/public/brand/lencana.png', import.meta.url));
// named by content, so the files can be cached for good and a new badge is picked up at once
const H = createHash('sha256').update(readFileSync(SUMBER)).digest('hex').slice(0, 10);
const UKURAN = [96, 192, 384];
const berkas = (n) => `/thumb/lencana/${H}-${n}.webp`;

/** The badge for the page header ('h', 46 px) or footer ('f', 120 px). */
export function lambang(id) {
  const besar = id === 'f' ? 120 : 46;
  return `<img class="lambang" src="${berkas(id === 'f' ? 384 : 96)}" srcset="${UKURAN.map((n) => `${berkas(n)} ${n}w`).join(', ')}" sizes="${besar}px" width="${besar}" height="${besar}" alt="" decoding="async"${id === 'h' ? ' fetchpriority="high"' : ''}>`;
}

/** ICO container holding PNG images (PNG-in-ICO is supported by every current browser). */
function ico(pngs) {
  const kepala = Buffer.alloc(6 + 16 * pngs.length);
  kepala.writeUInt16LE(0, 0); kepala.writeUInt16LE(1, 2); kepala.writeUInt16LE(pngs.length, 4);
  let off = kepala.length;
  pngs.forEach(([ukuran, buf], n) => {
    const p = 6 + 16 * n;
    kepala.writeUInt8(ukuran >= 256 ? 0 : ukuran, p); kepala.writeUInt8(ukuran >= 256 ? 0 : ukuran, p + 1);
    kepala.writeUInt8(0, p + 2); kepala.writeUInt8(0, p + 3); kepala.writeUInt16LE(1, p + 4); kepala.writeUInt16LE(32, p + 6);
    kepala.writeUInt32LE(buf.length, p + 8); kepala.writeUInt32LE(off, p + 12);
    off += buf.length;
  });
  return Buffer.concat([kepala, ...pngs.map(([, b]) => b)]);
}

/** Writes the badge sizes and every icon from the badge. */
export async function buatIkon({ sharp, KELUAR }) {
  const src = readFileSync(SUMBER);
  mkdirSync(join(KELUAR, 'thumb', 'lencana'), { recursive: true });
  for (const n of UKURAN) writeFileSync(join(KELUAR, berkas(n).slice(1)), await sharp(src).resize(n, n).webp({ quality: 88, alphaQuality: 100 }).toBuffer());
  const png = (n) => sharp(src).resize(n, n).png({ compressionLevel: 9 }).toBuffer();
  writeFileSync(join(KELUAR, 'favicon-32.png'), await png(32));
  // the SVG favicon carries the badge itself (browsers that prefer SVG icons show the same picture)
  writeFileSync(join(KELUAR, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><image width="64" height="64" href="data:image/png;base64,${(await png(64)).toString('base64')}"/></svg>`);
  writeFileSync(join(KELUAR, 'favicon.ico'), ico([[16, await png(16)], [32, await png(32)], [48, await png(48)]]));
  // the app icons in a 256-colour palette: a fraction of the weight, no visible difference at icon size
  const ikon = (n) => sharp(src).resize(n, n).png({ palette: true, quality: 92, effort: 10, compressionLevel: 9 }).toBuffer();
  writeFileSync(join(KELUAR, 'ikon-192.png'), await ikon(192));
  writeFileSync(join(KELUAR, 'ikon-512.png'), await ikon(512));
  // the home-screen icon is square and opaque (iOS rounds the corners itself): the badge on the museum's ivory
  writeFileSync(join(KELUAR, 'apple-touch-icon.png'), await sharp({ create: { width: 180, height: 180, channels: 4, background: '#fbf8f1' } }).composite([{ input: await sharp(src).resize(164, 164).png().toBuffer(), gravity: 'centre' }]).flatten({ background: '#fbf8f1' }).png().toBuffer());
  return UKURAN.length;
}
