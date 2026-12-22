/**
 * th paintings: one museum-quality painting for every hall (100 per website) and one for every Masterpiece (100 per
 * website), painted in this repository's own Cloudflare account inside the free daily Workers AI allocation and kept in
 * its own R2 bucket. The Worker shows a hall's painting for every number of that hall, each number with its own framing
 * (inti.mjs potong), so no two numbers look the same; numbers whose painting is not ready keep the old drawing.
 *
 * Order (owner, 22 Dec 2026: real museum paintings matching each gallery's theme): first the halls of 2th Botanical
 * Wonders, then the first hall of every gallery of every site (so every gallery card shows a painting), then the other
 * halls, then the Masterpieces. Already painted keys are skipped, so each run continues where the last one stopped.
 *
 * env: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_EMAIL, CLOUDFLARE_API_KEY; MAKS (max paintings this run, default 80);
 *      BATAS (neurons this run may use, default 9000 of the 10,000 free a day); SHARP_DIR (where sharp is installed).
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';
import DUNIA from '../../app/src/dunia.json' with { type: 'json' };

const ACC = process.env.CLOUDFLARE_ACCOUNT_ID;
const H = { 'X-Auth-Email': process.env.CLOUDFLARE_EMAIL, 'X-Auth-Key': process.env.CLOUDFLARE_API_KEY };
const CF = `https://api.cloudflare.com/client/v4/accounts/${ACC}`;
export const EMBER = 'th-karya';
const MODEL_TEKS = '@cf/google/gemma-4-26b-a4b-it';
const MODEL_LUKIS = '@cf/black-forest-labs/flux-2-klein-4b';
const NEURON_LUKIS = 110; // 1024×1024 = four output tiles × 26.05 neurons, rounded up
const NEURON_TEKS = 80; // ten short briefs ≈ 2,000 tokens out × 27.3 per 1,000, rounded up
const MAKS = Number(process.env.MAKS || 80);
const BATAS = Math.min(Number(process.env.BATAS || 9000), 9000);
const log = (s) => console.log(s);
let pakai = 0;
let habis = false;

export const kunciAula = (domain, indeks) => `aula/${domain}/${String(indeks).padStart(2, '0')}`;
export const kunciMahakarya = (domain, ke) => `mahakarya/${domain}/${String(ke).padStart(3, '0')}`;

/** the painting queue in order, as [domain, 'aula'|'mahakarya', index] */
export function antrean() {
  const q = [];
  const dua = DUNIA.find((d) => d.domain === '2th.my.id');
  for (let a = 0; a < 10; a++) q.push([dua.domain, 'aula', a]); // 2th Botanical Wonders: gallery 1, halls 1–10
  for (let g = 0; g < 10; g++) for (const d of DUNIA) q.push([d.domain, 'aula', g * 10]); // first hall of every gallery
  for (let a = 1; a < 10; a++) for (let g = 0; g < 10; g++) for (const d of DUNIA) q.push([d.domain, 'aula', g * 10 + a]);
  for (let m = 1; m <= 100; m++) for (const d of DUNIA) q.push([d.domain, 'mahakarya', m]);
  const lihat = new Set();
  return q.filter(([d, j, i]) => { const k = `${d}|${j}|${i}`; if (lihat.has(k)) return false; lihat.add(k); return true; });
}

async function cf(path, init = {}) {
  const r = await fetch(`${CF}${path}`, { ...init, headers: { ...H, ...(init.headers ?? {}) }, signal: AbortSignal.timeout(180_000) });
  return r;
}
async function pastikanEmber() {
  const r = await cf(`/r2/buckets/${EMBER}`);
  if (r.ok) return;
  const b = await cf('/r2/buckets', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: EMBER }) });
  const j = await b.json().catch(() => ({}));
  if (!j.success) throw new Error(`R2 bucket ${EMBER} could not be created: ${(j.errors ?? []).map((e) => `${e.code} ${e.message}`).join('; ')}`);
  log(`R2 bucket ${EMBER} created`);
}
async function daftarAda() {
  const ada = new Set();
  let cursor = '';
  for (;;) {
    const r = await cf(`/r2/buckets/${EMBER}/objects?per_page=1000${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
    const j = await r.json();
    for (const o of j.result ?? []) ada.add(o.key);
    cursor = j.result_info?.cursor;
    if (!j.result_info?.is_truncated || !cursor) return ada;
  }
}
async function simpan(key, isi, jenis) {
  const r = await cf(`/r2/buckets/${EMBER}/objects/${key}`, { method: 'PUT', headers: { 'content-type': jenis }, body: isi });
  if (!r.ok) throw new Error(`R2 put ${key}: HTTP ${r.status}`);
}
async function baca(key) {
  const r = await cf(`/r2/buckets/${EMBER}/objects/${key}`);
  return r.ok ? r.text() : null;
}

function catatGagal(j, status) {
  const m = (j.errors ?? []).map((e) => `${e.code} ${e.message}`).join('; ') || `HTTP ${status}`;
  if (/4006|daily free allocation|neurons/i.test(m)) habis = true;
  return new Error(m.slice(0, 200));
}
async function tanya(messages) {
  if (habis || pakai + NEURON_TEKS > BATAS) throw new Error('free allocation reached');
  pakai += NEURON_TEKS;
  const r = await cf(`/ai/run/${MODEL_TEKS}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages, max_tokens: 2600, temperature: 0.8, chat_template_kwargs: { enable_thinking: false } }) });
  const j = await r.json().catch(() => ({}));
  if (!j.success) throw catatGagal(j, r.status);
  const res = j.result ?? {};
  const t = res.response ?? res.choices?.[0]?.message?.content ?? '';
  return typeof t === 'object' ? JSON.stringify(t) : String(t);
}
async function lukis(prompt) {
  if (habis || pakai + NEURON_LUKIS > BATAS) throw new Error('free allocation reached');
  pakai += NEURON_LUKIS;
  const f = new FormData();
  f.append('prompt', prompt);
  f.append('width', '1024');
  f.append('height', '1024');
  const r = await cf(`/ai/run/${MODEL_LUKIS}`, { method: 'POST', body: f });
  const jenis = r.headers.get('content-type') || '';
  if (r.ok && jenis.startsWith('image/')) return Buffer.from(await r.arrayBuffer());
  const j = await r.json().catch(() => ({}));
  if (j.result?.image) return Buffer.from(j.result.image, 'base64');
  throw catatGagal(j, r.status);
}

const SISTEM = 'You are the chief curator of a museum of one-of-one fine art. You design original paintings of the highest museum quality. You never name or imitate any artist, brand, character or real person, never depict sacred figures, and never ask for text, letters, logos, frames or signatures in an image.';
const arah = (d) => `Museum: ${d.brand} — ${d.tagline}. ${d.konsep} Colour world: ${d.warna}.`;

/** ten briefs (one per hall, or one per Masterpiece of a block of ten), written once and kept in R2 */
async function briefs(d, jenis, blok) {
  const key = jenis === 'aula' ? `brief/${d.domain}/galeri-${String(blok + 1).padStart(2, '0')}.json` : `brief/${d.domain}/mahakarya-${String(blok + 1).padStart(2, '0')}.json`;
  const ada = await baca(key);
  if (ada) return JSON.parse(ada);
  const g = d.galeri[blok];
  const minta = jenis === 'aula'
    ? `${arah(d)}\nGallery: ${g.nama} — theme: ${g.tema}.\nThe gallery has ten halls. Design the principal painting of each hall: ten clearly different subjects, all faithful to the theme "${g.tema}", together a coherent collection.`
    : `${arah(d)}\nCollection: ${d.mahakarya}, the hundred summit works of this museum (works ${blok * 10 + 1}–${blok * 10 + 10}). Design ten crowning paintings drawing on the museum's galleries (${d.galeri.map((x) => x.tema).join('; ')}), grander and richer than any hall painting, each a different subject.`;
  const teks = await tanya([{ role: 'system', content: SISTEM }, { role: 'user', content: `${minta}\nReturn ONLY a JSON array of ten objects: [{"subject": "a few words", "prompt": "a precise visual brief for a fine-art painting, 60-110 words: subject, composition, light, palette, brushwork or texture, mood, medium (e.g. oil on canvas, watercolour, gouache, tempera); museum masterpiece quality; invented figures only; no text, letters, frame or signature"}]` }]);
  const m = /\[[\s\S]*\]/.exec(teks.replace(/```(?:json)?/g, ''));
  const arr = m ? JSON.parse(m[0]) : [];
  if (arr.length < 10 || arr.some((x) => !x?.prompt)) throw new Error(`briefs for ${key} incomplete`);
  const sepuluh = arr.slice(0, 10).map((x) => ({ subject: String(x.subject ?? '').slice(0, 120), prompt: String(x.prompt).slice(0, 1200) }));
  await simpan(key, JSON.stringify(sepuluh), 'application/json');
  return sepuluh;
}

let sharp = null;
const muatSharp = () => (sharp ??= createRequire(join(process.env.SHARP_DIR || '/tmp/sharp', 'x.js'))('sharp'));

async function utama() {
  if (!ACC || !H['X-Auth-Key']) throw new Error('CLOUDFLARE_* secrets missing');
  await pastikanEmber();
  const ada = await daftarAda();
  const sisa = antrean().filter(([d, j, i]) => !ada.has(`${j === 'aula' ? kunciAula(d, i) : kunciMahakarya(d, i)}.webp`));
  log(`paintings still to make: ${sisa.length}; this run: up to ${MAKS}, ${BATAS} neurons`);
  let jadi = 0;
  for (const [domain, jenis, i] of sisa) {
    if (jadi >= MAKS || habis) break;
    const d = DUNIA.find((x) => x.domain === domain);
    const blok = jenis === 'aula' ? Math.floor(i / 10) : Math.floor((i - 1) / 10);
    try {
      const b = (await briefs(d, jenis, blok))[jenis === 'aula' ? i % 10 : (i - 1) % 10];
      let gambar;
      for (let coba = 0; coba < 2 && !gambar; coba++) {
        try { gambar = await lukis(`${b.prompt} Fine-art painting, museum masterpiece quality, rich detail, harmonious composition, no text, no letters, no frame, no signature.`); } catch (e) { if (habis || coba) throw e; }
      }
      const s = muatSharp();
      const info = await s(gambar).metadata();
      if (gambar.length < 30_000 || !info.width) throw new Error(`empty image (${gambar.length} B)`);
      const dasar = jenis === 'aula' ? kunciAula(domain, i) : kunciMahakarya(domain, i);
      await simpan(`${dasar}-k.webp`, await s(gambar).resize({ width: 480 }).webp({ quality: 80 }).toBuffer(), 'image/webp');
      await simpan(`${dasar}.webp`, await s(gambar).resize({ width: 1024 }).webp({ quality: 88 }).toBuffer(), 'image/webp');
      await simpan(`${dasar}.json`, JSON.stringify({ subject: b.subject, dilukis: new Date().toISOString() }), 'application/json');
      jadi++;
      log(`painted ${dasar} — ${b.subject}`);
    } catch (e) {
      log(`::warning::${domain} ${jenis} ${i}: ${e.message}`);
      if (/free allocation|R2 put/.test(e.message)) break;
    }
  }
  log(`done: ${jadi} paintings this run, about ${pakai} neurons`);
  if (!jadi && sisa.length) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) await utama();
