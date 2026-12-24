/**
 * Removes from the R2 bucket th-karya the works that the archive koleksi-th already holds, so each work lives in one
 * place only: the archive that axto.io and axto.my.id show (owner, 23–24 Dec 2026: „Setelah NFT d pindahkan … ke axto,
 * hapus aja data th“; „Hapus aja data2 yg sudah di migrasi kan biar ga pusing dan ga campur aduk“).
 *
 * Deleted: karya/<domain>/<n>.webp, <n>-k.webp and <n>.json of every work in the archive (its picture checked there
 * first), and the first hall paintings under aula/ whose work is in the archive. Kept: katalog/, judul/ and antrean/,
 * the painting engine's own bookkeeping (which numbers are painted, which titles are used, which numbers are being
 * painted), so the engine never paints a number twice; the article writer's penulis-mitra/ ledger; anything unknown;
 * the bucket itself. A work painted after the archive was made is not in it and stays until the next export.
 * The workflow runs this after every export (so R2 holds only new works) and on a manual run.
 *   env: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_EMAIL, CLOUDFLARE_API_KEY; ARSIP (unpacked archive folder)
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ACC = process.env.CLOUDFLARE_ACCOUNT_ID;
const H = { 'X-Auth-Email': process.env.CLOUDFLARE_EMAIL, 'X-Auth-Key': process.env.CLOUDFLARE_API_KEY };
const CF = `https://api.cloudflare.com/client/v4/accounts/${ACC}/r2/buckets/th-karya/objects`;
const ARSIP = process.env.ARSIP || 'arsip';

/** Which keys of the bucket belong to a work the archive holds. `punya(domain, n)` says whether it holds it. */
export function yangDihapus(kunci, punya) {
  return kunci.filter((k) => {
    let m = /^karya\/([^/]+)\/(\d+)(?:-k)?\.(?:webp|json)$/.exec(k);
    if (m) return punya(m[1], Number(m[2]));
    m = /^aula\/([^/]+)\/(\d{2})(?:-k)?\.(?:webp|json)$/.exec(k);  // first painting of hall NN = number NN·10^7
    if (m) return punya(m[1], Number(m[2]) * 10_000_000);
    return false;
  });
}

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

async function utama() {
  if (!ACC || !H['X-Auth-Key']) throw new Error('CLOUDFLARE_* secrets missing');
  const data = JSON.parse(readFileSync(join(ARSIP, 'koleksi.json'), 'utf8'));
  // only works whose picture is really in the archive count as moved
  const diArsip = new Set(data.situs.flatMap((s) => s.karya.filter((k) => existsSync(join(ARSIP, 'karya', s.domain, `${k.n}.webp`))).map((k) => `${s.domain}#${k.n}`)));
  if (!diArsip.size) throw new Error('arsip kosong: tidak ada yang dihapus');
  const kunci = await semua();
  console.log(`arsip: ${diArsip.size} karya · isi ember sebelum: ${ringkas(kunci)}`);
  const hapus = yangDihapus(kunci, (d, n) => diArsip.has(`${d}#${n}`));
  let gagal = 0;
  for (const k of hapus) {
    const r = await fetch(`${CF}/${k.split('/').map(encodeURIComponent).join('/')}`, { method: 'DELETE', headers: H, signal: AbortSignal.timeout(60_000) }).catch(() => null);
    if (!r?.ok) { gagal++; console.log(`::warning::gagal hapus ${k}: ${r?.status ?? 'tanpa jawaban'}`); }
  }
  const sesudah = await semua();
  console.log(`dihapus: ${hapus.length - gagal} berkas · gagal: ${gagal}`);
  console.log(`isi ember sesudah: ${ringkas(sesudah)}`);
  if (gagal) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) await utama();
