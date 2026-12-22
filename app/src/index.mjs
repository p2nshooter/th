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

/** Member Portal: the works of this site a wallet holds now. Read from Base (Transfer events to the wallet since the
 *  contracts went live, then ownerOf of each), so nothing about members is stored here. */
const MULAI = 73737884; // block the nine contracts went live
const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
// public Base nodes, tried in turn (the first that answers is used)
const NODE = [RPC, 'https://base-rpc.publicnode.com', 'https://base.drpc.org'];
async function rpc(method, params) {
  let galat = 'rpc';
  for (const u of NODE) {
    try {
      const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
      const teks = await r.text();
      let j = null; try { j = JSON.parse(teks); } catch { /* not JSON */ }
      if (j && 'result' in j && !j.error) return j.result;
      galat = j?.error?.message || `${r.status} ${teks.slice(0, 80)}`;
      if (/range|limit|too (many|large)|exceed/i.test(galat)) throw Object.assign(new Error(galat), { lebar: true });
    } catch (e) { if (e.lebar) throw e; galat = String(e?.message || e); }
  }
  throw new Error(galat);
}
async function log(kontrak, topik, dari, sampai, dalam = 0) {
  try {
    return await rpc('eth_getLogs', [{ address: kontrak, topics: topik, fromBlock: '0x' + dari.toString(16), toBlock: '0x' + sampai.toString(16) }]);
  } catch (e) {
    if (dalam > 8 || sampai <= dari) throw e;
    const tengah = Math.floor((dari + sampai) / 2); // range too wide for the node: split it
    return [...await log(kontrak, topik, dari, tengah, dalam + 1), ...await log(kontrak, topik, tengah + 1, sampai, dalam + 1)];
  }
}
async function koleksi(env, s, kontrak, akun) {
  if (!kontrak) return { akun, karya: [] };
  const akhir = Number.parseInt(await rpc('eth_blockNumber', []), 16);
  const masuk = await log(kontrak, [TRANSFER, null, '0x' + akun.slice(2).padStart(64, '0')], MULAI, akhir);
  const calon = [...new Set(masuk.map((l) => BigInt(l.topics[3]).toString()))].map(Number).filter((n) => sah(n));
  const karya = [];
  for (const n of calon.slice(0, 500)) {
    try {
      const p = await rpc('eth_call', [{ to: kontrak, data: '0x6352211e' + BigInt(n).toString(16).padStart(64, '0') }, 'latest']);
      if (('0x' + p.slice(-40)).toLowerCase() !== akun) continue;
      const c = await cerita(env, s, n);
      karya.push({ nomor: n, judul: c?.judul_id ?? null, judul_en: c?.judul_en ?? null });
    } catch { /* not minted or moved on */ }
  }
  return { akun, karya: karya.sort((a, b) => a.nomor - b.nomor) };
}

export const kontrakSitus = (s) => (ALAMAT.aktif ? ALAMAT.situs?.[s.domain] ?? null : null);

export default {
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
