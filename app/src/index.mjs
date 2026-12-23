/**
 * th Worker: serves the nine th websites (1th–9th.my.id) from one Worker, one world per host name.
 * Static files (th.css, th.js) come from the assets binding; pages, metadata and artwork are generated here on request and
 * cached by the CDN. No database, no secrets: buying happens in the visitor's wallet against the website contract.
 */
import ALAMAT from './alamat.json' with { type: 'json' };
import { HARGA_USDC, gambarLukisan, gambarTunggu, hargaUsdc, letak, metadata, metadataKontrak, sah, situsDari } from './inti.mjs';
import { beranda, halamanAula, halamanGaleri, halamanMahakarya, halamanMember, halamanNft, lambang } from './halaman.mjs';

const RPC = 'https://mainnet.base.org';
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const json = (o, status = 200, cache = 'no-store') => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache, 'access-control-allow-origin': '*' } });
const html = (h, cache = 'public, max-age=300') => new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': cache, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' } });
const svg = (s, cache = 'public, max-age=31536000, immutable') => new Response(s, { headers: { 'content-type': 'image/svg+xml', 'cache-control': cache, 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:" } });
/** base64 of bytes, in chunks (Workers have btoa, not Buffer) */
function b64(bytes) {
  let t = '';
  for (let i = 0; i < bytes.length; i += 0x8000) t += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(t);
}
/** the site's catalogue of painted numbers (R2 katalog/<domain>.json), kept a minute per Worker instance */
const tidakAda = () => new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
const SIMPAN = new WeakMap();
async function katalog(env, s) {
  if (!env.KARYA) return { aula: {}, mahakarya: [] };
  if (!SIMPAN.has(env.KARYA)) SIMPAN.set(env.KARYA, new Map());
  const peta = SIMPAN.get(env.KARYA);
  const c = peta.get(s.domain);
  if (c && c.t > Date.now() - 60_000) return c.kat;
  let kat = { aula: {}, mahakarya: [] };
  try { const o = env.KARYA ? await env.KARYA.get(`katalog/${s.domain}.json`) : null; if (o) kat = await o.json(); } catch { /* keep empty */ }
  peta.set(s.domain, { t: Date.now(), kat });
  return kat;
}
async function cerita(env, s, n) {
  try { const o = env.KARYA ? await env.KARYA.get(`karya/${s.domain}/${n}.json`) : null; return o ? await o.json() : null; } catch { return null; }
}
/** the artwork of a number: its own painting once painted, the site's quiet panel until then */
async function karya(env, s, n) {
  const o = env.KARYA ? await env.KARYA.get(`karya/${s.domain}/${n}.webp`) : null;
  if (!o) return svg(gambarTunggu(s), 'public, max-age=3600');
  return svg(gambarLukisan(s, n, b64(new Uint8Array(await o.arrayBuffer()))), 'public, max-age=604800');
}

/** Member Portal: the works of this site a wallet holds now. The owner of every painted work is read from Base in one
 *  Multicall3 call per thousand works (no event scan, no node limit), so nothing about members is stored here. */
const MULTICALL = '0xcA11bde05977b3631167028862bE2a173976CA11';
const kata = (v) => BigInt(v).toString(16).padStart(64, '0');
/** tryAggregate(false, [(kontrak, ownerOf(n))...]) encoded by hand */
function panggilanPemilik(kontrak, nomor) {
  const n = nomor.length;
  const alamat = kontrak.slice(2).toLowerCase().padStart(64, '0');
  let kepala = '', badan = '';
  nomor.forEach((x, i) => {
    kepala += kata(n * 32 + i * 160);
    badan += alamat + kata(64) + kata(36) + ('6352211e' + kata(x)).padEnd(128, '0');
  });
  return '0xbce38bd7' + kata(0) + kata(64) + kata(n) + kepala + badan;
}
/** decodes (bool, bytes)[] into the owner of each number, or null where ownerOf reverted (not yet owned) */
function bacaPemilik(hex, banyak) {
  const h = hex.slice(2);
  const w = (i) => h.slice(i * 2, i * 2 + 64);
  const awal = Number.parseInt(w(0), 16);
  const n = Number.parseInt(w(awal), 16);
  const hasil = [];
  for (let i = 0; i < Math.min(n, banyak); i++) {
    const t = awal + 32 + Number.parseInt(w(awal + 32 + i * 32), 16);
    const ok = Number.parseInt(w(t), 16) === 1;
    const b = t + Number.parseInt(w(t + 32), 16);
    const pjg = Number.parseInt(w(b), 16);
    hasil.push(ok && pjg >= 32 ? '0x' + w(b + 32).slice(24) : null);
  }
  return hasil;
}
async function rpc(method, params) {
  const r = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  const teks = await r.text();
  let j = null; try { j = JSON.parse(teks); } catch { /* not JSON */ }
  if (j && 'result' in j && !j.error) return j.result;
  throw new Error(j?.error?.message || `${r.status} ${teks.slice(0, 80)}`);
}
async function koleksi(env, s, kontrak, akun) {
  if (!kontrak) return { akun, karya: [] };
  const kat = await katalog(env, s);
  const semua = [...Object.values(kat.aula ?? {}).flat(), ...(kat.mahakarya ?? [])].filter((n) => sah(n));
  const milik = [];
  for (let i = 0; i < semua.length; i += 1000) {
    const potong = semua.slice(i, i + 1000);
    const pemilik = bacaPemilik(await rpc('eth_call', [{ to: MULTICALL, data: panggilanPemilik(kontrak, potong) }, 'latest']), potong.length);
    potong.forEach((n, k) => { if (pemilik[k] === akun) milik.push(n); });
  }
  const karya = [];
  for (const n of milik.sort((a, b) => a - b).slice(0, 200)) {
    const c = await cerita(env, s, n);
    karya.push({ nomor: n, judul: c?.judul_id ?? null, judul_en: c?.judul_en ?? null });
  }
  return { akun, karya };
}
export { panggilanPemilik, bacaPemilik };

export const kontrakSitus = (s) => (ALAMAT.aktif ? ALAMAT.situs?.[s.domain] ?? null : null);

export const asli = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const s = situsDari(url.hostname) ?? (url.hostname.endsWith('.workers.dev') ? situsDari(url.searchParams.get('situs') ?? '1th.my.id') : null);
    if (!s) return tidakAda();
    let jalur = url.pathname;
    const lang = jalur === '/en' || jalur.startsWith('/en/') ? 'en' : 'id';
    if (lang === 'en') jalur = jalur.slice(3) || '/';
    const kontrak = kontrakSitus(s);
    let m;

    if (jalur === '/') return html(beranda(s, lang, kontrak, await katalog(env, s)));
    if ((m = jalur.match(/^\/galeri\/(10|[1-9])$/))) return html(halamanGaleri(s, lang, Number(m[1]), await katalog(env, s)));
    if ((m = jalur.match(/^\/aula\/(\d{1,2})$/))) return html(halamanAula(s, lang, Number(m[1]), await katalog(env, s)));
    if (jalur === '/member') return html(halamanMember(s, lang, kontrak));
    if ((m = jalur.match(/^\/api\/koleksi\/(0x[0-9a-fA-F]{40})$/))) {
      try { return json(await koleksi(env, s, kontrak, m[1].toLowerCase()), 200, 'public, max-age=30'); } catch (e) { return json({ error: 'rantai', rincian: String(e?.message || e).slice(0, 200) }, 503, 'no-store'); }
    }
    if (jalur === '/mahakarya') return html(halamanMahakarya(s, lang, await katalog(env, s)));
    if ((m = jalur.match(/^\/nft\/(\d{1,10})\/lihat$/)) && sah(Number(m[1]))) return html(halamanNft(s, lang, Number(m[1]), kontrak, await cerita(env, s, Number(m[1]))));
    if ((m = jalur.match(/^\/nft\/(\d{1,10})$/)) && sah(Number(m[1]))) return json(metadata(s, Number(m[1]), { kontrak, cerita: await cerita(env, s, Number(m[1])) }), 200, 'public, max-age=3600');
    if ((m = jalur.match(/^\/gambar\/(\d{1,10})\.svg$/)) && sah(Number(m[1]))) return karya(env, s, Number(m[1]));
    if ((m = jalur.match(/^\/karya\/([a-z0-9.]+)\/(\d{1,10})(-k)?\.webp$/)) && m[1] === s.domain && sah(Number(m[2]))) {
      const o = env.KARYA ? await env.KARYA.get(jalur.slice(1)) : null;
      return o ? new Response(o.body, { headers: { 'content-type': 'image/webp', 'cache-control': 'public, max-age=604800', 'x-content-type-options': 'nosniff' } }) : tidakAda();
    }
    // the painted works of this site (numbers per hall and Masterpieces); title and story of each are at /nft/<n>
    if (jalur === '/api/katalog') return json(await katalog(env, s), 200, 'public, max-age=300');
    if (jalur === '/kontrak.json') return json(metadataKontrak(s), 200, 'public, max-age=86400');
    if (jalur === '/lambang.svg') return svg(lambang(s));
    if (jalur === '/api/situs') return json({ domain: s.domain, brand: s.brand, kontrak, usdc: USDC, hargaUsdc: HARGA_USDC.toString(), rpc: RPC }, 200, 'public, max-age=300');
    if ((m = jalur.match(/^\/api\/harga\/(\d{1,10})$/)) && sah(Number(m[1]))) {
      const n = Number(m[1]);
      return json({ nomor: n, letak: letak(n), usdc: hargaUsdc(n).toString() }, 200, 'public, max-age=86400');
    }
    if (jalur === '/api/sehat') {
      return json({ ok: true, situs: s.domain, aktif: Boolean(kontrak) });
    }
    if (jalur === '/robots.txt') return new Response(`User-agent: *\nAllow: /\nSitemap: https://${s.domain}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain' } });
    if (jalur === '/sitemap.xml') {
      const u = ['/', '/mahakarya', ...s.galeri.map((_, i) => `/galeri/${i + 1}`), ...Array.from({ length: 100 }, (_, i) => `/aula/${i}`)];
      return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u.map((p) => `<url><loc>https://${s.domain}${p}</loc></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml' } });
    }
    return env.ASSETS ? env.ASSETS.fetch(request) : tidakAda();
  },
};

/**
 * The th websites as NFT museums are closed (owner, 22–23 Dec 2026): every painted work now lives at axto.io, in the
 * Pavilion of Nine Worlds. Pages go there; the token addresses fixed in each contract (/nft/<n>, /gambar/<n>.svg,
 * /karya/…) answer with a permanent redirect to the work's own files at axto.io, so a wallet or marketplace still finds
 * every token. Numbers that were never painted keep their generated metadata. Nothing is read from storage here.
 */
import PINDAH from './pindah.json' with { type: 'json' };
const TUJUAN = PINDAH.tujuan;
const pindah = (u, status = 301) => new Response(null, { status, headers: { location: u, 'cache-control': status === 301 ? 'public, max-age=86400' : 'no-store' } });
export function alamatBaru(host, pathname) {
  const s = situsDari(host);
  const p = s ? PINDAH.situs[s.domain] : null;
  if (!p) return null;
  let jalur = pathname;
  const en = jalur === '/en' || jalur.startsWith('/en/');
  if (en) jalur = jalur.slice(3) || '/';
  const awal = `${TUJUAN}${en ? '/en' : ''}/paviliun/${p.slug}/`;
  const ada = (n) => p.nomor.includes(n);
  let m;
  if ((m = jalur.match(/^\/nft\/(\d{1,10})\/lihat$/))) return [ada(Number(m[1])) ? `${awal}${Number(m[1])}/` : awal, 301];
  if ((m = jalur.match(/^\/nft\/(\d{1,10})$/)) && ada(Number(m[1]))) return [`${TUJUAN}/media/dunia/${p.slug}/${Number(m[1])}.json`, 301];
  if ((m = jalur.match(/^\/gambar\/(\d{1,10})\.svg$/)) && ada(Number(m[1]))) return [`${TUJUAN}/media/dunia/${p.slug}/${Number(m[1])}.webp`, 301];
  if ((m = jalur.match(/^\/karya\/[a-z0-9.]+\/(\d{1,10})(-k)?\.webp$/)) && ada(Number(m[1]))) return [`${TUJUAN}/media/dunia/${p.slug}/${Number(m[1])}${m[2] ?? ''}.webp`, 301];
  if (jalur === '/' || jalur === '/mahakarya' || jalur === '/member' || /^\/(galeri|aula)\/\d{1,2}$/.test(jalur)) return [awal, 302];
  return null;
}
export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    const host = url.hostname.endsWith('.workers.dev') ? url.searchParams.get('situs') ?? '1th.my.id' : url.hostname;
    const baru = alamatBaru(host, url.pathname);
    if (baru) return pindah(baru[0], baru[1]);
    const { KARYA, ...lain } = env; // the paintings are no longer read here
    return asli.fetch(request, lain);
  },
};
