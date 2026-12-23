/**
 * Deletes the th NFT data from the R2 bucket th-karya once the collection lives at axto.io (owner, 23 Dec 2026: „Setelah
 * NFT d pindahkan … ke axto, hapus aja data th“). Only the NFT prefixes are deleted (karya/, katalog/, judul/, antrean/,
 * aula/); every other key (the article writer's penulis-mitra/ ledger and anything unknown) stays and is listed. The bucket
 * itself stays. Refuses to run unless the archive release koleksi-th holds every catalogued work.
 *   env: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_EMAIL, CLOUDFLARE_API_KEY; ARSIP (path of the downloaded archive folder)
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const HAPUS = ['karya/', 'katalog/', 'judul/', 'antrean/', 'aula/'];
const ACC = process.env.CLOUDFLARE_ACCOUNT_ID;
const H = { 'X-Auth-Email': process.env.CLOUDFLARE_EMAIL, 'X-Auth-Key': process.env.CLOUDFLARE_API_KEY };
const CF = `https://api.cloudflare.com/client/v4/accounts/${ACC}/r2/buckets/th-karya/objects`;
const ARSIP = process.env.ARSIP || 'arsip';

async function semua() {
  const out = [];
  let cursor = '';
  for (;;) {
    const j = await (await fetch(`${CF}?per_page=1000${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { headers: H, signal: AbortSignal.timeout(60_000) })).json();
    if (!j.success) throw new Error(`daftar: ${(j.errors ?? []).map((e) => e.code + ' ' + e.message).join('; ')}`);
    out.push(...j.result.map((o) => o.key));
    if (!j.result_info?.is_truncated || !j.result_info?.cursor || j.result_info.cursor === cursor || !j.result.length) break;
    cursor = j.result_info.cursor;
  }
  return out;
}
const ringkas = (keys) => Object.entries(keys.reduce((a, k) => { const p = k.split('/')[0] + '/'; a[p] = (a[p] ?? 0) + 1; return a; }, {})).map(([p, n]) => `${p} ${n}`).join(' · ') || '(kosong)';

// 1) the archive must hold every work the bucket still catalogues
const data = JSON.parse(readFileSync(join(ARSIP, 'koleksi.json'), 'utf8'));
const diArsip = new Set(data.situs.flatMap((s) => s.karya.map((k) => `${s.domain}#${k.n}`)));
for (const s of data.situs) for (const k of s.karya) if (!existsSync(join(ARSIP, 'karya', s.domain, `${k.n}.webp`))) throw new Error(`arsip tanpa gambar ${s.domain} #${k.n}`);
const kunci = await semua();
for (const k of kunci.filter((x) => /^katalog\/.+\.json$/.test(x))) {
  const kat = await (await fetch(`${CF}/${k}`, { headers: H })).json();
  const d = k.slice(8, -5);
  for (const n of [...Object.values(kat.aula ?? {}).flat(), ...(kat.mahakarya ?? [])]) if (!diArsip.has(`${d}#${n}`)) throw new Error(`${d} #${n} ada di katalog tetapi tidak di arsip: TIDAK ada yang dihapus`);
}
console.log(`arsip lengkap: ${diArsip.size} karya`);
console.log(`isi ember sebelum: ${ringkas(kunci)}`);

// 2) delete the NFT prefixes only
const hapus = kunci.filter((k) => HAPUS.some((p) => k.startsWith(p)));
let gagal = 0;
for (const k of hapus) {
  const r = await fetch(`${CF}/${k.split('/').map(encodeURIComponent).join('/')}`, { method: 'DELETE', headers: H, signal: AbortSignal.timeout(60_000) }).catch(() => null);
  if (!r?.ok) { gagal++; console.log(`::warning::gagal hapus ${k}: ${r?.status ?? 'tanpa jawaban'}`); }
}
const sesudah = await semua();
console.log(`dihapus: ${hapus.length - gagal} berkas · gagal: ${gagal}`);
console.log(`isi ember sesudah: ${ringkas(sesudah)}`);
if (sesudah.some((k) => HAPUS.some((p) => k.startsWith(p)))) { console.log('::error::masih ada data NFT di ember'); process.exit(1); }
