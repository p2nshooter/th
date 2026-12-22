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

/** Ten classes per hall (B.1 §5), one million numbers each. Every NFT has the same price (owner, 22 Dec 2026: $10). */
export const KELAS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'].map((kode) => ({ kode }));
/** price of every NFT in USDC units (6 decimals) = ThSitus721.HARGA */
export const HARGA_USDC = 10_000_000n;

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

/** price in USDC units (6 decimals): the same for every valid number */
export function hargaUsdc(n) {
  return letak(n) ? HARGA_USDC : null;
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

/** the artwork of a painted number as SVG: its own painting (base64 webp) inside the site's frame (richer by class) */
export function gambarLukisan(s, n, b64) {
  const l = letak(n);
  if (!l) return null;
  const bingkai = l.mahakarya ? 30 : Math.max(6, (l.kelas + 1) * 3);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 1000" width="1000" height="1000">`
    + `<image x="0" y="0" width="1000" height="1000" preserveAspectRatio="xMidYMid slice" href="data:image/webp;base64,${b64}" xlink:href="data:image/webp;base64,${b64}"/>`
    + `<rect x="${bingkai / 2}" y="${bingkai / 2}" width="${1000 - bingkai}" height="${1000 - bingkai}" fill="none" stroke="${s.palet.utama}" stroke-width="${bingkai}"/>`
    + `</svg>`;
}

/** a number whose painting is not ready yet: the site's colours and emblem only (never shown in the galleries) */
export function gambarTunggu(s) {
  const p = s.palet;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000"><defs><radialGradient id="r"><stop offset="0" stop-color="${p.aksen}" stop-opacity=".35"/><stop offset="1" stop-color="${p.gelap}"/></radialGradient></defs><rect width="1000" height="1000" fill="url(#r)"/><circle cx="500" cy="500" r="150" fill="none" stroke="${p.utama}" stroke-width="10" opacity=".7"/><rect x="15" y="15" width="970" height="970" fill="none" stroke="${p.utama}" stroke-width="30"/></svg>`;
}

/** true when a site's catalogue (R2 katalog/<domain>.json) lists the number as painted */
export function terlukis(kat, n) {
  if (!kat) return false;
  const l = letak(n);
  if (!l) return false;
  return l.mahakarya ? (kat.mahakarya ?? []).includes(n) : (kat.aula?.[String(l.indeks)] ?? []).includes(n);
}

/** ERC-721 metadata of one NFT (B.1 §4: name, serial, creator, description, category, image, issue facts, first price) */
export function metadata(s, n, { kontrak = null, cerita = null } = {}) {
  const l = letak(n);
  if (!l) return null;
  const t = namaTempat(s, l);
  const harga = hargaUsdc(n);
  const atribut = [
    { trait_type: 'Website', value: s.domain },
    { trait_type: 'Gallery', value: t.galeri },
    ...(l.mahakarya ? [{ trait_type: 'Collection', value: 'Masterpiece' }, { trait_type: 'Masterpiece', value: l.ke, display_type: 'number' }]
      : [{ trait_type: 'Hall', value: t.aula }, { trait_type: 'Serial', value: l.urut + 1, display_type: 'number' }]),
    { trait_type: 'Price (USD)', value: Number(harga / USDC_DESIMAL), display_type: 'number' },
    ...[['Style', 'gaya'], ['Palette', 'palet'], ['Mood', 'suasana'], ['Era', 'era'], ['Subject', 'subjek']]
      .filter(([, k]) => cerita?.sifat?.[k]).map(([nama, k]) => ({ trait_type: nama, value: String(cerita.sifat[k]) })),
    { trait_type: 'Edition', value: '1/1' },
    { trait_type: 'Creator', value: s.brand },
  ];
  return {
    name: cerita?.judul_en ? `${cerita.judul_en} — ${judul(s, n)}` : judul(s, n),
    description: `${cerita?.narasi_en ? `${cerita.narasi_en}\n\n` : ''}${s.brand} — ${s.tagline}. ${t.galeri}${l.mahakarya ? '' : `, ${t.aula} (${t.tema})`}. One of a kind: token ${n} on Base${kontrak ? `, contract ${kontrak}` : ''}.`,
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
