/**
 * th paintings, Kaggle lane: prepares a batch of works for the free Kaggle GPU (ops/lukis/kaggle/kerja.py) and brings
 * the finished paintings into R2. Same order as the Workers AI lane (ops/lukis/lukis.mjs putaran); numbers already
 * painted or already sent to Kaggle are skipped, so the two lanes never paint the same number.
 *   node ops/lukis/kaggle.mjs siapkan <count> <kernel.py out>   writes the kernel with its jobs, marks them in flight
 *   node ops/lukis/kaggle.mjs unggah <dir>                       uploads <dir>/<domain>/<n>.{webp,-k.webp,json}
 */
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import DUNIA from '../../app/src/dunia.json' with { type: 'json' };
import { letak } from '../../app/src/inti.mjs';
import { putaran, EMBER, LAJUR_KAGGLE, kunciAntrean } from './lukis.mjs';

const LAJUR = Number(process.env.LAJUR || 1);
const ANTREAN = kunciAntrean(LAJUR);

const ACC = process.env.CLOUDFLARE_ACCOUNT_ID;
const H = { 'X-Auth-Email': process.env.CLOUDFLARE_EMAIL, 'X-Auth-Key': process.env.CLOUDFLARE_API_KEY };
const CF = `https://api.cloudflare.com/client/v4/accounts/${ACC}/r2/buckets/${EMBER}/objects`;
const log = (s) => console.log(s);
const ambil = async (k) => { const r = await fetch(`${CF}/${k}`, { headers: H }); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; };
const ambilJson = async (k, awal) => { const b = await ambil(k); return b ? JSON.parse(b.toString('utf8')) : awal; };
async function simpan(k, isi, jenis) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`${CF}/${k}`, { method: 'PUT', headers: { ...H, 'content-type': jenis }, body: isi });
    if (r.ok) return;
    await new Promise((x) => setTimeout(x, 1500 * (i + 1)));
  }
  throw new Error(`R2 put ${k} failed`);
}
const adaDi = (kat, n) => { const l = letak(n); return l.mahakarya ? kat.mahakarya.includes(n) : (kat.aula[String(l.indeks)] ?? []).includes(n); };
const kunciJudul = (dom, g) => `judul/${dom}/g${g === 'm' ? 'm' : g + 1}.json`;

/** adds numbers to a site's catalogue, re-reading it first so the other lanes' additions are kept; reads it back and
 *  tries again when another lane wrote at the same moment */
export async function tambahKatalog(dom, nomor) {
  for (let coba = 0; coba < 6; coba++) {
    const kat = await ambilJson(`katalog/${dom}.json`, { aula: {}, mahakarya: [] });
    let kurang = 0;
    for (const n of nomor) {
      if (adaDi(kat, n)) continue;
      const l = letak(n);
      if (l.mahakarya) kat.mahakarya.push(n); else (kat.aula[String(l.indeks)] ??= []).push(n);
      kurang++;
    }
    if (!kurang) return;
    await simpan(`katalog/${dom}.json`, JSON.stringify(kat), 'application/json');
    await new Promise((x) => setTimeout(x, 1500 + Math.random() * 2500));
  }
  throw new Error(`catalogue of ${dom} kept changing; numbers not all saved`);
}

async function siapkan(jumlah, keluar) {
  const kat = {};
  for (const d of DUNIA) kat[d.domain] = await ambilJson(`katalog/${d.domain}.json`, { aula: {}, mahakarya: [] });
  const sibuk = new Set();
  for (const l of LAJUR_KAGGLE) for (const [d, n] of (await ambilJson(kunciAntrean(l), { nomor: [] })).nomor) sibuk.add(`${d}|${n}`);
  const kerja = [];
  const judul = new Map();
  luar: for (let r = 0; r < 100_000; r++) {
    for (const [dom, g, nomor] of putaran(r)) {
      for (const n of nomor) {
        if (kerja.length >= jumlah) break luar;
        if (adaDi(kat[dom], n) || sibuk.has(`${dom}|${n}`)) continue;
        const d = DUNIA.find((x) => x.domain === dom);
        const kj = kunciJudul(dom, g);
        if (!judul.has(kj)) judul.set(kj, await ambilJson(kj, []));
        kerja.push({ domain: dom, n, brand: d.brand, tagline: d.tagline, konsep: d.konsep, warna: d.warna,
          galeri: g === 'm' ? d.mahakarya : d.galeri[g].nama, tema: g === 'm' ? `the summit works of the museum, drawing on all its galleries (${d.galeri.map((x) => x.tema).join('; ')})` : d.galeri[g].tema,
          g, dipakai: judul.get(kj).slice(-60) });
      }
    }
  }
  const kode = readFileSync(new URL('./kaggle/kerja.py', import.meta.url), 'utf8').replace('__JOBS__', JSON.stringify(kerja).replace(/'''/g, '')).replace('__BATAS_DETIK__', String(Number(process.env.BATAS_DETIK || 5 * 3600)));
  writeFileSync(keluar, kode);
  await simpan(ANTREAN, JSON.stringify({ mulai: new Date().toISOString(), nomor: kerja.map((k) => [k.domain, k.n]) }), 'application/json');
  log(`lane ${LAJUR}: kernel prepared with ${kerja.length} works (${[...new Set(kerja.map((k) => k.domain))].join(', ')})`);
}

async function unggah(dir) {
  let jadi = 0;
  if (existsSync(dir)) {
    for (const dom of readdirSync(dir)) {
      if (!DUNIA.some((d) => d.domain === dom)) continue;
      const kat = await ambilJson(`katalog/${dom}.json`, { aula: {}, mahakarya: [] });
      const baru = [];
      const judulBaru = new Map();
      for (const f of readdirSync(join(dir, dom)).filter((x) => /^\d+\.json$/.test(x))) {
        const n = Number(f.slice(0, -5));
        const l = letak(n);
        if (!l || adaDi(kat, n)) continue;
        const besar = join(dir, dom, `${n}.webp`);
        const kecil = join(dir, dom, `${n}-k.webp`);
        if (!existsSync(besar) || !existsSync(kecil)) continue;
        const cerita = JSON.parse(readFileSync(join(dir, dom, f), 'utf8'));
        await simpan(`karya/${dom}/${n}-k.webp`, readFileSync(kecil), 'image/webp');
        await simpan(`karya/${dom}/${n}.webp`, readFileSync(besar), 'image/webp');
        await simpan(`karya/${dom}/${n}.json`, JSON.stringify({ ...cerita, jalur: 'kaggle' }), 'application/json');
        baru.push(n);
        const kj = kunciJudul(dom, l.mahakarya ? 'm' : Math.floor(l.indeks / 10));
        (judulBaru.get(kj) ?? judulBaru.set(kj, []).get(kj)).push(cerita.judul_en);
        jadi++;
        if (baru.length % 100 === 0) await tambahKatalog(dom, baru);
      }
      if (baru.length) await tambahKatalog(dom, baru);
      for (const [kj, t] of judulBaru) await simpan(kj, JSON.stringify([...(await ambilJson(kj, [])), ...t]), 'application/json');
      log(`${dom}: ${baru.length} new works`);
    }
  }
  await simpan(ANTREAN, JSON.stringify({ nomor: [] }), 'application/json');
  log(`lane ${LAJUR}: uploaded ${jadi} works from Kaggle`);
}

const [, , mode, a, b] = process.argv;
if (mode === 'siapkan') await siapkan(Number(a || 1000), b);
else if (mode === 'unggah') await unggah(a);
else { console.error('usage: kaggle.mjs siapkan <count> <out.py> | unggah <dir>'); process.exit(2); }
