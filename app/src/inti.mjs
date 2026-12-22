/**
 * th core: token numbers, places, prices and the artwork of every NFT (Master v2 B.0 §2, B.1 §4–§6, B.2 §21–§22).
 * Pure functions only, shared by the Worker, the build and the tests.
 */
import DUNIA from './dunia.json' with { type: 'json' };

export { DUNIA };
export const PER_AULA = 10_000_000;
export const PER_KELAS = 1_000_000;
export const AWAL_MAHAKARYA = 1_000_000_000;
export const JUMLAH_MAHAKARYA = 100;
export const USDC_DESIMAL = 1_000_000n;

/** Ten price classes per hall, USD (B.1 §5): one million numbers each, fixed for good once sold. */
export const KELAS = [
  { kode: 'I', usd: 100 },
  { kode: 'II', usd: 250 },
  { kode: 'III', usd: 500 },
  { kode: 'IV', usd: 1_000 },
  { kode: 'V', usd: 5_000 },
  { kode: 'VI', usd: 10_000 },
  { kode: 'VII', usd: 50_000 },
  { kode: 'VIII', usd: 100_000 },
  { kode: 'IX', usd: 1_000_000 },
  { kode: 'X', usd: 10_000_000 },
];

export const situsDari = (host) => DUNIA.find((d) => d.domain === String(host).toLowerCase().replace(/^www\./, '')) ?? null;

/** true for every number a website contract can ever issue (same rule as ThSitus721.sah) */
export function sah(n) {
  if (!Number.isSafeInteger(n) || n < 0) return false;
  return n < AWAL_MAHAKARYA || (n > AWAL_MAHAKARYA && n <= AWAL_MAHAKARYA + JUMLAH_MAHAKARYA);
}

/** where a number belongs: gallery 1–10 and hall 1–10 (index 0–99), class, sequence; or Masterpiece 1–100 */
export function letak(n) {
  if (!sah(n)) return null;
  if (n > AWAL_MAHAKARYA) return { mahakarya: true, ke: n - AWAL_MAHAKARYA };
  const indeks = Math.floor(n / PER_AULA);
  const urut = n % PER_AULA;
  return { mahakarya: false, indeks, galeri: Math.floor(indeks / 10) + 1, aula: (indeks % 10) + 1, urut, kelas: Math.floor(urut / PER_KELAS) };
}

export const nomorAula = (indeks, urut) => indeks * PER_AULA + urut;
export const nomorMahakarya = (ke) => AWAL_MAHAKARYA + ke;

/** first price in USDC units (6 decimals), integer only (B.2 §22: no floating point) */
export function hargaUsdc(n) {
  const l = letak(n);
  if (!l) return null;
  if (l.mahakarya) return 10_000_000n * USDC_DESIMAL + (BigInt(l.ke - 1) * 90_000_000n * USDC_DESIMAL) / 99n;
  return BigInt(KELAS[l.kelas].usd) * USDC_DESIMAL;
}

export const formatUsd = (usdc) => {
  const sen = (BigInt(usdc) + 5_000n) / 10_000n; // to whole cents, rounded
  const d = sen / 100n;
  const c = Number(sen % 100n);
  return `$${d.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${c ? `.${String(c).padStart(2, '0')}` : ''}`;
};

/** gallery and hall names of a website: "Orlunea Gallery", "Aula Orlunea 03" (B.1 §4) */
export function namaTempat(s, l) {
  if (l.mahakarya) return { galeri: s.mahakarya, aula: s.mahakarya };
  const g = s.galeri[l.galeri - 1];
  const akar = g.nama.replace(/ Gallery$/, '');
  return { galeri: g.nama, tema: g.tema, aula: `Aula ${akar} ${String(l.aula).padStart(2, '0')}` };
}

/** the unique title of a work: site, place and serial, never repeated (the number is unique in the contract) */
export function judul(s, n) {
  const l = letak(n);
  if (!l) return null;
  const t = namaTempat(s, l);
  if (l.mahakarya) return `${s.mahakarya} No. ${String(l.ke).padStart(3, '0')}`;
  return `${t.aula} · No. ${String(l.urut + 1).padStart(7, '0')}`;
}

// ---------------------------------------------------------------- artwork: deterministic, one of a kind per number

/** 32-bit hash (FNV-1a) of the site and the number: the seed of the artwork */
function benih(teks) {
  let h = 0x811c9dc5;
  for (let i = 0; i < teks.length; i++) {
    h ^= teks.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
function acak(seed) {
  let x = seed || 1;
  return () => {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    return x / 4294967296;
  };
}

/**
 * The artwork of one NFT as SVG: the site's palette, a composition drawn from the number, the class shown as a frame of
 * growing richness. Same number, same picture, every time; no two numbers give the same picture.
 */
export function gambar(s, n) {
  const l = letak(n);
  if (!l) return null;
  const r = acak(benih(`${s.domain}#${n}`));
  const p = s.palet;
  const tingkat = l.mahakarya ? 10 : l.kelas + 1;
  const bentuk = [];
  const jumlah = 6 + Math.floor(r() * 10) + tingkat;
  for (let i = 0; i < jumlah; i++) {
    const x = (r() * 1000).toFixed(1);
    const y = (r() * 1000).toFixed(1);
    const w = (40 + r() * 380).toFixed(1);
    const warna = [p.utama, p.aksen, p.terang][Math.floor(r() * 3)];
    const op = (0.12 + r() * 0.5).toFixed(2);
    const jenis = Math.floor(r() * 4);
    if (jenis === 0) bentuk.push(`<circle cx="${x}" cy="${y}" r="${(w / 2).toFixed(1)}" fill="${warna}" opacity="${op}"/>`);
    else if (jenis === 1) bentuk.push(`<rect x="${x}" y="${y}" width="${w}" height="${(40 + r() * 380).toFixed(1)}" fill="${warna}" opacity="${op}" transform="rotate(${(r() * 360).toFixed(0)} ${x} ${y})"/>`);
    else if (jenis === 2) bentuk.push(`<path d="M${x} ${y} Q${(r() * 1000).toFixed(0)} ${(r() * 1000).toFixed(0)} ${(r() * 1000).toFixed(0)} ${(r() * 1000).toFixed(0)}" stroke="${warna}" stroke-width="${(2 + r() * 18).toFixed(1)}" fill="none" opacity="${op}"/>`);
    else bentuk.push(`<ellipse cx="${x}" cy="${y}" rx="${(w / 2).toFixed(1)}" ry="${(w / 5).toFixed(1)}" fill="${warna}" opacity="${op}" transform="rotate(${(r() * 180).toFixed(0)} ${x} ${y})"/>`);
  }
  const bingkai = Math.max(6, tingkat * 3);
  const sudut = (r() * 360).toFixed(0);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">`
    + `<defs><linearGradient id="l" gradientTransform="rotate(${sudut} .5 .5)"><stop offset="0" stop-color="${p.gelap}"/><stop offset="1" stop-color="${p.aksen}" stop-opacity=".55"/></linearGradient></defs>`
    + `<rect width="1000" height="1000" fill="url(#l)"/>${bentuk.join('')}`
    + `<rect x="${bingkai / 2}" y="${bingkai / 2}" width="${1000 - bingkai}" height="${1000 - bingkai}" fill="none" stroke="${p.utama}" stroke-width="${bingkai}"/>`
    + `</svg>`;
}

/** ERC-721 metadata of one NFT (B.1 §4: name, serial, creator, description, category, image, issue facts, first price) */
export function metadata(s, n, { kontrak = null } = {}) {
  const l = letak(n);
  if (!l) return null;
  const t = namaTempat(s, l);
  const harga = hargaUsdc(n);
  const atribut = [
    { trait_type: 'Website', value: s.domain },
    { trait_type: 'Gallery', value: t.galeri },
    ...(l.mahakarya ? [{ trait_type: 'Collection', value: 'Masterpiece' }, { trait_type: 'Masterpiece', value: l.ke, display_type: 'number' }]
      : [{ trait_type: 'Hall', value: t.aula }, { trait_type: 'Class', value: `Class ${KELAS[l.kelas].kode}` }, { trait_type: 'Serial', value: l.urut + 1, display_type: 'number' }]),
    { trait_type: 'First price (USD)', value: Number(harga / USDC_DESIMAL), display_type: 'number' },
  ];
  return {
    name: judul(s, n),
    description: `${s.brand} — ${s.tagline}. ${t.galeri}${l.mahakarya ? '' : `, ${t.aula} (${t.tema})`}. One of a kind: token ${n} on Base${kontrak ? `, contract ${kontrak}` : ''}.`,
    image: `https://${s.domain}/gambar/${n}.svg`,
    external_url: `https://${s.domain}/nft/${n}/lihat`,
    created_by: s.brand,
    attributes: atribut,
  };
}

/** contractURI of a website (OpenSea collection metadata) */
export function metadataKontrak(s) {
  return {
    name: s.brand,
    description: `${s.tagline}. ${s.identitas}`,
    image: `https://${s.domain}/lambang.svg`,
    external_link: `https://${s.domain}/`,
    seller_fee_basis_points: 250,
  };
}
