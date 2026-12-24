/**
 * Export of the th collection for axto.io (owner, 22–23 Dec 2026: „Semua gambar NFT yg ada di th pindahin ke axto.io dengan
 * galerry nya masing2“). Copies every painted work of the nine websites out of the R2 bucket th-karya into one folder:
 *   KELUAR/koleksi.json   { dibuat, situs: [{ domain, brand, tagline, identitas, mahakarya, palet, galeri, kontrak,
 *                            karya: [{ n, galeri, aula, urut | mahakarya, judul, cerita }] }] }
 *   KELUAR/karya/<domain>/<n>.webp (1024 px) and <n>-k.webp (400 px)
 * Reads only; deletes nothing. The workflow packs the folder and attaches it to the release koleksi-th of this repository.
 * Owner, 24 Dec 2026 („Hapus aja data2 yg sudah di migrasi kan biar ga pusing dan ga campur aduk“): R2 now only holds the
 * works painted since the last export. So the new archive is the previous archive (LAMA, its unpacked folder) plus what R2
 * holds; a work in both is taken from R2. After the upload, ops/pindah/hapus.mjs removes the exported works from R2.
 *   env: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_EMAIL, CLOUDFLARE_API_KEY; KELUAR (default koleksi-th); LAMA (optional)
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import ALAMAT from '../../app/src/alamat.json' with { type: 'json' };
import DUNIA from '../../app/src/dunia.json' with { type: 'json' };
import { judul, letak, namaTempat, sah } from '../../app/src/inti.mjs';

const ACC = process.env.CLOUDFLARE_ACCOUNT_ID;
const H = { 'X-Auth-Email': process.env.CLOUDFLARE_EMAIL, 'X-Auth-Key': process.env.CLOUDFLARE_API_KEY };
const CF = `https://api.cloudflare.com/client/v4/accounts/${ACC}/r2/buckets/th-karya/objects`;
const KELUAR = process.env.KELUAR || 'koleksi-th';

async function ambil(key) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`${CF}/${key}`, { headers: H, signal: AbortSignal.timeout(60_000) }).catch(() => null);
    if (r?.ok) return Buffer.from(await r.arrayBuffer());
    if (r?.status === 404) return null;
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)));
  }
  throw new Error(`R2 ${key}: tidak terbaca`);
}

const LAMA = process.env.LAMA || '';
const lama = LAMA && existsSync(join(LAMA, 'koleksi.json')) ? JSON.parse(readFileSync(join(LAMA, 'koleksi.json'), 'utf8')) : { situs: [] };
const lamaDari = (domain) => new Map((lama.situs.find((x) => x.domain === domain)?.karya ?? []).filter((k) => existsSync(join(LAMA, 'karya', domain, `${k.n}.webp`))).map((k) => [k.n, k]));
const keluar = { dibuat: new Date().toISOString(), situs: [] };
let jumlah = 0, dariR2 = 0, dariLama = 0;
for (const s of DUNIA) {
  const diLama = lamaDari(s.domain);
  const kb = await ambil(`katalog/${s.domain}.json`);
  const kat = kb ? JSON.parse(kb.toString('utf8')) : { aula: {}, mahakarya: [] };
  const nomor = [...Object.values(kat.aula ?? {}).flat(), ...(kat.mahakarya ?? []), ...diLama.keys()].filter((n) => sah(n));
  mkdirSync(join(KELUAR, 'karya', s.domain), { recursive: true });
  const karya = [];
  for (const n of [...new Set(nomor)].sort((a, b) => a - b)) {
    const besar = await ambil(`karya/${s.domain}/${n}.webp`);
    if (!besar && diLama.has(n)) {  // already exported earlier and since removed from R2: kept as it was
      for (const f of [`${n}.webp`, `${n}-k.webp`]) if (existsSync(join(LAMA, 'karya', s.domain, f))) copyFileSync(join(LAMA, 'karya', s.domain, f), join(KELUAR, 'karya', s.domain, f));
      if (!existsSync(join(KELUAR, 'karya', s.domain, `${n}-k.webp`))) copyFileSync(join(LAMA, 'karya', s.domain, `${n}.webp`), join(KELUAR, 'karya', s.domain, `${n}-k.webp`));
      karya.push(diLama.get(n)); dariLama++;
      continue;
    }
    if (!besar) { console.log(`::warning::${s.domain} #${n}: lukisan tidak ada, dilewati`); continue; }
    dariR2++;
    const kecil = (await ambil(`karya/${s.domain}/${n}-k.webp`)) ?? besar;
    const cb = await ambil(`karya/${s.domain}/${n}.json`);
    const c = cb ? JSON.parse(cb.toString('utf8')) : {};
    writeFileSync(join(KELUAR, 'karya', s.domain, `${n}.webp`), besar);
    writeFileSync(join(KELUAR, 'karya', s.domain, `${n}-k.webp`), kecil);
    const l = letak(n);
    const t = namaTempat(s, l);
    karya.push({
      n,
      ...(l.mahakarya ? { mahakarya: l.ke } : { galeri: l.galeri, aula: l.aula, urut: l.urut + 1 }),
      tempat: { galeri: t.galeri, tema: t.tema ?? null, aula: t.aula },
      judul: judul(s, n),
      cerita: { judul_id: c.judul_id ?? null, judul_en: c.judul_en ?? null, narasi_id: c.narasi_id ?? null, narasi_en: c.narasi_en ?? null, sifat: c.sifat ?? null, dilukis: c.dilukis ?? null },
    });
  }
  jumlah += karya.length;
  keluar.situs.push({ domain: s.domain, brand: s.brand, tagline: s.tagline, identitas: s.identitas, mahakarya: s.mahakarya, palet: s.palet, galeri: s.galeri, kontrak: ALAMAT.situs?.[s.domain] ?? null, karya });
  console.log(`${s.domain} (${s.brand}): ${karya.length} karya`);
}
// once the NFT data is deleted from R2, never replace the archive with an empty one
if (!jumlah) { console.log('::error::tidak ada karya di R2: arsip lama dibiarkan'); process.exit(1); }
writeFileSync(join(KELUAR, 'koleksi.json'), JSON.stringify(keluar));
console.log(`jumlah: ${jumlah} karya (${dariR2} dari R2, ${dariLama} dari arsip sebelumnya)`);
