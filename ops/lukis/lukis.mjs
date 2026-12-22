/**
 * th paintings: every NFT number gets its own painting and its own story (title and narration in Indonesian and English),
 * painted in this repository's own Cloudflare account inside the free daily Workers AI allocation and kept in its R2
 * bucket th-karya. The sites show only numbers that already have their painting (owner, 22 Dec 2026: every work unique,
 * beautiful, with its own narration; paint now, do not wait for buyers).
 *
 * Order: rounds. In round r every hall of every website gets one new work, at serial (r mod 10) × 1,000,000 +
 * floor(r / 10) of the hall (so the ten price classes fill in turn), written ten at a time per gallery (one design call
 * per ten works, each with the titles already used in that gallery, so no subject repeats); in rounds 0–9 each website
 * also gets ten Masterpieces. Each run continues where the last one stopped.
 *
 * R2: karya/<domain>/<n>.webp (1024 px) · karya/<domain>/<n>-k.webp (400 px) · karya/<domain>/<n>.json (story) ·
 *     katalog/<domain>.json ({ aula: { "<hall>": [n…] }, mahakarya: [n…] }) · judul/<domain>/g<g>.json (titles used).
 * env: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_EMAIL, CLOUDFLARE_API_KEY; MAKS (works this run, default 80);
 *      BATAS (neurons this run may use, default 9000 of the free 10,000 a day); SHARP_DIR.
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';
import DUNIA from '../../app/src/dunia.json' with { type: 'json' };
import { PER_KELAS, nomorAula, nomorMahakarya } from '../../app/src/inti.mjs';

const ACC = process.env.CLOUDFLARE_ACCOUNT_ID;
const H = { 'X-Auth-Email': process.env.CLOUDFLARE_EMAIL, 'X-Auth-Key': process.env.CLOUDFLARE_API_KEY };
const CF = `https://api.cloudflare.com/client/v4/accounts/${ACC}`;
export const EMBER = 'th-karya';
/** Kaggle lanes: lane 1 is th's own account, lanes 2–4 are partner accounts (Worker AI Mitra). Each keeps its own queue. */
export const LAJUR_KAGGLE = [1, 2, 3, 4];
export const kunciAntrean = (lajur) => `antrean/kaggle${Number(lajur) > 1 ? '-' + Number(lajur) : ''}.json`;
const MODEL_TEKS = '@cf/google/gemma-4-26b-a4b-it';
const MODEL_LUKIS = '@cf/black-forest-labs/flux-2-klein-4b';
const NEURON_LUKIS = 110; // 1024×1024 = four output tiles × 26.05 neurons, rounded up
const NEURON_RANCANG = 130; // ten designs ≈ 4,000 tokens out × 27.3 per 1,000 + input, rounded up
const MAKS = Number(process.env.MAKS || 80);
const BATAS = Math.min(Number(process.env.BATAS || 9000), 9000);
const MB_PER_KARYA = 0.2; // ≈ 1024 px + 400 px webp; R2 free storage is 10 GB, stop at 9 GB
const BATAS_KARYA = Math.floor(9000 / MB_PER_KARYA);
const log = (s) => console.log(s);
let pakai = 0;
let habis = false;

/** the works of round r, in order: [domain, gallery 0–9 or 'm', [numbers…]] */
export function putaran(r) {
  const out = [];
  const urut = (r % 10) * PER_KELAS + Math.floor(r / 10);
  for (const d of DUNIA) {
    for (let g = 0; g < 10; g++) out.push([d.domain, g, Array.from({ length: 10 }, (_, a) => nomorAula(g * 10 + a, urut))]);
    if (r < 10) out.push([d.domain, 'm', Array.from({ length: 10 }, (_, k) => nomorMahakarya(r * 10 + k + 1))]);
  }
  return out;
}

async function cf(path, init = {}) {
  return fetch(`${CF}${path}`, { ...init, headers: { ...H, ...(init.headers ?? {}) }, signal: AbortSignal.timeout(180_000) });
}
async function pastikanEmber() {
  if ((await cf(`/r2/buckets/${EMBER}`)).ok) return;
  const j = await (await cf('/r2/buckets', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: EMBER }) })).json().catch(() => ({}));
  if (!j.success) throw new Error(`R2 bucket ${EMBER} could not be created: ${(j.errors ?? []).map((e) => `${e.code} ${e.message}`).join('; ')}`);
}
async function simpan(key, isi, jenis) {
  const r = await cf(`/r2/buckets/${EMBER}/objects/${key}`, { method: 'PUT', headers: { 'content-type': jenis }, body: isi });
  if (!r.ok) throw new Error(`R2 put ${key}: HTTP ${r.status}`);
}
async function ambil(key) {
  const r = await cf(`/r2/buckets/${EMBER}/objects/${key}`);
  return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
}
const ambilJson = async (key, awal) => { const b = await ambil(key); return b ? JSON.parse(b.toString('utf8')) : awal; };

function gagal(j, status) {
  const m = (j.errors ?? []).map((e) => `${e.code} ${e.message}`).join('; ') || `HTTP ${status}`;
  if (/4006|daily free allocation|neurons/i.test(m)) habis = true;
  return new Error(m.slice(0, 200));
}
async function tanya(messages) {
  if (habis || pakai + NEURON_RANCANG > BATAS) throw new Error('free allocation reached');
  pakai += NEURON_RANCANG;
  const r = await cf(`/ai/run/${MODEL_TEKS}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages, max_tokens: 6000, temperature: 0.9, chat_template_kwargs: { enable_thinking: false } }) });
  const j = await r.json().catch(() => ({}));
  if (!j.success) throw gagal(j, r.status);
  const t = j.result?.response ?? j.result?.choices?.[0]?.message?.content ?? '';
  return typeof t === 'object' ? JSON.stringify(t) : String(t);
}
async function lukis(prompt, seed) {
  if (habis || pakai + NEURON_LUKIS > BATAS) throw new Error('free allocation reached');
  pakai += NEURON_LUKIS;
  for (const pakaiSeed of [true, false]) {
    const f = new FormData();
    f.append('prompt', prompt);
    f.append('width', '1024');
    f.append('height', '1024');
    if (pakaiSeed) f.append('seed', String(seed));
    const r = await cf(`/ai/run/${MODEL_LUKIS}`, { method: 'POST', body: f });
    if (r.ok && (r.headers.get('content-type') || '').startsWith('image/')) return Buffer.from(await r.arrayBuffer());
    const j = await r.json().catch(() => ({}));
    if (j.result?.image) return Buffer.from(j.result.image, 'base64');
    const e = gagal(j, r.status);
    if (habis || !pakaiSeed) throw e;
  }
  throw new Error('no image');
}

const SISTEM = 'You are the chief curator of a museum of one-of-one fine art. You design original paintings of the highest museum quality and write their wall texts with restraint and depth. You never name or imitate any artist, brand, character or real person, never depict sacred figures, never invent historical facts, and never ask for text, letters, logos, frames or signatures in an image.';

/** the hall's look, put ahead of every brief so the works of one gallery read as one collection (as rubiy.de does) */
const gayaAula = (d, g) => `${g === 'm' ? `A masterpiece of ${d.brand}` : `Gallery theme: ${d.galeri[g].tema}`}. Colour world: ${d.warna}.`;
const kata = (t) => String(t ?? '').trim().split(/\s+/).filter(Boolean).length;

/** ten designs for one gallery (or the Masterpieces) of one website: title, story in id/en, painting brief */
async function rancang(d, g, dipakai) {
  const tema = g === 'm' ? `${d.mahakarya}: the summit works of this museum, drawing on all its galleries (${d.galeri.map((x) => x.tema).join('; ')}), grander and richer than any hall work` : `${d.galeri[g].nama} — theme: ${d.galeri[g].tema}`;
  const minta = `Museum: ${d.brand} — ${d.tagline}. ${d.konsep} Colour world: ${d.warna}.
Gallery: ${tema}.
Titles already in this gallery (every new work must differ completely in subject and idea): ${dipakai.slice(-120).join(' · ') || 'none yet'}.
Design TEN new original paintings for this gallery, ten clearly different subjects, all faithful to its theme.
Return ONLY a JSON array of ten objects:
[{"title_en": "...", "title_id": "the same title in natural Indonesian", "story_en": "70-100 words of museum wall text: what the work shows and what it evokes; no prices, no invented facts or people", "story_id": "the same story in natural, elegant Indonesian", "prompt": "a precise visual brief for the painting, 60-110 words: subject, composition, light, palette, brushwork or texture, mood, medium (oil on canvas, watercolour, gouache, tempera or similar); invented figures only; no text, letters, frame or signature", "medium": "the medium named in the brief, e.g. oil on canvas", "palette": "three or four colour names, comma separated", "mood": "two mood words, comma separated", "era": "the age or epoch the scene evokes, a few words", "subject": "the subject in at most 60 characters"}]`;
  for (let coba = 0; coba < 2; coba++) {
    const teks = await tanya([{ role: 'system', content: SISTEM }, { role: 'user', content: minta }]);
    const m = /\[[\s\S]*\]/.exec(teks.replace(/```(?:json)?/g, ''));
    let arr = [];
    try { arr = m ? JSON.parse(m[0]) : []; } catch { arr = []; }
    const lihat = new Set(dipakai.map((x) => x.toLowerCase()));
    arr = arr.filter((x) => x?.title_en && x?.prompt && x?.story_en && x?.story_id && kata(x.story_en) >= 55 && kata(x.story_id) >= 45 && !lihat.has(String(x.title_en).toLowerCase()) && lihat.add(String(x.title_en).toLowerCase()));
    if (arr.length >= 10) return arr.slice(0, 10);
  }
  throw new Error(`designs for ${d.domain} ${g} incomplete`);
}

let sharp = null;
const muatSharp = () => (sharp ??= createRequire(join(process.env.SHARP_DIR || '/tmp/sharp', 'x.js'))('sharp'));
const potongTeks = (t, n) => String(t ?? '').trim().slice(0, n);
/** the traits card of a work (owner, 22 Dec 2026: every NFT has its traits, like axto.io) */
const sifatDari = (w) => {
  const o = { gaya: potongTeks(w.medium, 60), palet: potongTeks(w.palette, 80), suasana: potongTeks(w.mood, 60), era: potongTeks(w.era, 60), subjek: potongTeks(w.subject, 80) };
  return Object.values(o).some(Boolean) ? o : null;
};

/** traits for works painted before the traits card existed: one text call per ten works, from title and story */
async function lengkapiSifat(daftar) {
  const minta = `For each museum painting below, give its traits. Return ONLY a JSON array in the same order, one object per painting: {"medium": "e.g. oil on canvas", "palette": "three or four colour names, comma separated", "mood": "two mood words, comma separated", "era": "the age or epoch it evokes, a few words", "subject": "at most 60 characters"}.

${daftar.map((x, i) => `${i + 1}. ${x.judul_en ?? ''} — ${String(x.narasi_en ?? '').slice(0, 500)}`).join('\n')}`;
  const teks = await tanya([{ role: 'system', content: SISTEM }, { role: 'user', content: minta }]);
  const m = /\[[\s\S]*\]/.exec(teks.replace(/```(?:json)?/g, ''));
  const arr = m ? JSON.parse(m[0]) : [];
  return daftar.map((_, i) => (arr[i] ? sifatDari(arr[i]) : null));
}

async function utama() {
  if (!ACC || !H['X-Auth-Key']) throw new Error('CLOUDFLARE_* secrets missing');
  await pastikanEmber();
  const katalog = {};
  for (const d of DUNIA) katalog[d.domain] = await ambilJson(`katalog/${d.domain}.json`, { aula: {}, mahakarya: [] });
  const jalan = new Set();
  for (const l of LAJUR_KAGGLE) for (const [dd, nn] of (await ambilJson(kunciAntrean(l), { nomor: [] })).nomor) jalan.add(`${dd}|${nn}`);
  const ada = (dom, n) => jalan.has(`${dom}|${n}`) || (n >= 1_000_000_001 ? katalog[dom].mahakarya.includes(n) : Object.values(katalog[dom].aula).some((l) => l.includes(n)));
  const jumlah = () => Object.values(katalog).reduce((a, k) => a + k.mahakarya.length + Object.values(k.aula).reduce((b, l) => b + l.length, 0), 0);
  const ubah = new Set();
  const tambah = (dom, n) => {
    const k = katalog[dom];
    if (n >= 1_000_000_001) k.mahakarya.push(n);
    else (k.aula[String(Math.floor(n / 10_000_000))] ??= []).push(n);
    ubah.add(dom);
  };
  const simpanKatalog = async () => {
    for (const dom of ubah) {
      // re-read first and keep what the Kaggle lane added meanwhile
      const kini = await ambilJson(`katalog/${dom}.json`, { aula: {}, mahakarya: [] });
      const k = katalog[dom];
      k.mahakarya = [...new Set([...kini.mahakarya, ...k.mahakarya])];
      for (const [a, l] of Object.entries(kini.aula)) k.aula[a] = [...new Set([...l, ...(k.aula[a] ?? [])])];
      await simpan(`katalog/${dom}.json`, JSON.stringify(k), 'application/json');
    }
    ubah.clear();
  };

  // the first hall paintings (one per hall, 22 Dec) become the works of their hall's first number, with a story added
  for (const d of DUNIA) {
    for (let i = 0; i < 100; i++) {
      const n = nomorAula(i, 0);
      if (ada(d.domain, n)) continue;
      const lama = await ambil(`aula/${d.domain}/${String(i).padStart(2, '0')}.webp`);
      if (!lama) continue;
      const kecil = await ambil(`aula/${d.domain}/${String(i).padStart(2, '0')}-k.webp`);
      await simpan(`karya/${d.domain}/${n}.webp`, lama, 'image/webp');
      await simpan(`karya/${d.domain}/${n}-k.webp`, await muatSharp()(kecil ?? lama).resize({ width: 400 }).webp({ quality: 80 }).toBuffer(), 'image/webp');
      const info = await ambilJson(`aula/${d.domain}/${String(i).padStart(2, '0')}.json`, {});
      await simpan(`karya/${d.domain}/${n}.json`, JSON.stringify({ judul_en: info.subject ?? null, judul_id: info.subject ?? null, lama: true }), 'application/json');
      tambah(d.domain, n);
      log(`moved the hall painting ${d.domain} hall ${i} to number ${n}`);
    }
  }
  await simpanKatalog();

  let jadi = 0;
  log(`works on the sites: ${jumlah()}; this run: up to ${MAKS}, ${BATAS} neurons; storage stop at ${BATAS_KARYA} works`);
  luar: for (let r = 0; r < 100_000; r++) {
    for (const [dom, g, nomor] of putaran(r)) {
      if (jadi >= MAKS || habis || jumlah() >= BATAS_KARYA) break luar;
      const sisa = nomor.filter((n) => !ada(dom, n));
      if (!sisa.length) continue;
      const d = DUNIA.find((x) => x.domain === dom);
      const kJudul = `judul/${dom}/g${g === 'm' ? 'm' : g + 1}.json`;
      try {
        const dipakai = await ambilJson(kJudul, []);
        const desain = await rancang(d, g, dipakai);
        for (const [i, n] of sisa.entries()) {
          if (jadi >= MAKS || habis) break;
          const w = desain[i % desain.length];
          const gambar = await lukis(`${gayaAula(d, g)} ${w.prompt} Museum-quality fine art painting, the whole canvas filled edge to edge with paint, visible brushwork and canvas texture, masterful composition, harmonious colour, no text, no letters, no signature, no watermark, no frame, no border.`, n % 2_147_483_647);
          const s = muatSharp();
          const meta = await s(gambar).metadata();
          if (gambar.length < 30_000 || !meta.width) throw new Error(`empty image (${gambar.length} B)`);
          await simpan(`karya/${dom}/${n}-k.webp`, await s(gambar).resize({ width: 400 }).webp({ quality: 80 }).toBuffer(), 'image/webp');
          await simpan(`karya/${dom}/${n}.webp`, await s(gambar).resize({ width: 1024 }).webp({ quality: 84 }).toBuffer(), 'image/webp');
          await simpan(`karya/${dom}/${n}.json`, JSON.stringify({ judul_en: potongTeks(w.title_en, 120), judul_id: potongTeks(w.title_id, 120), narasi_en: potongTeks(w.story_en, 1400), narasi_id: potongTeks(w.story_id, 1400), sifat: sifatDari(w), dilukis: new Date().toISOString() }), 'application/json');
          dipakai.push(potongTeks(w.title_en, 120));
          tambah(dom, n);
          jadi++;
          log(`painted ${dom} ${n} — ${potongTeks(w.title_en, 80)}`);
        }
        await simpan(kJudul, JSON.stringify(dipakai), 'application/json');
        await simpanKatalog();
      } catch (e) {
        log(`::warning::${dom} ${g}: ${e.message}`);
        await simpanKatalog();
        if (/free allocation|R2 put/.test(e.message)) break luar;
      }
    }
  }
  await simpanKatalog();

  // traits for older works, ten per text call, while the free allocation lasts (at most SIFAT_MAKS works a run)
  let berSifat = 0;
  const SIFAT_MAKS = Number(process.env.SIFAT_MAKS || 400);
  sifat: for (const d of DUNIA) {
    const k = katalog[d.domain];
    const semua = [...Object.values(k.aula).flat(), ...k.mahakarya];
    for (let i = 0; i < semua.length; i += 10) {
      if (habis || berSifat >= SIFAT_MAKS || pakai + NEURON_RANCANG > BATAS) break sifat;
      const kel = [];
      for (const n of semua.slice(i, i + 10)) {
        const j = await ambilJson(`karya/${d.domain}/${n}.json`, null);
        if (j && !j.sifat && j.narasi_en) kel.push({ n, j });
      }
      if (!kel.length) continue;
      try {
        const hasil = await lengkapiSifat(kel.map((x) => x.j));
        for (const [x, sf] of kel.map((x, idx) => [x, hasil[idx]])) {
          if (!sf) continue;
          await simpan(`karya/${d.domain}/${x.n}.json`, JSON.stringify({ ...x.j, sifat: sf }), 'application/json');
          berSifat++;
        }
      } catch (e) {
        log(`::warning::traits ${d.domain}: ${e.message}`);
        if (/free allocation/.test(e.message)) break sifat;
      }
    }
  }
  if (berSifat) log(`traits added to ${berSifat} earlier works`);
  log(`done: ${jadi} new works this run, about ${pakai} neurons; ${jumlah()} works on the sites`);
  if (!jadi && !habis && jumlah() < BATAS_KARYA) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) await utama();
