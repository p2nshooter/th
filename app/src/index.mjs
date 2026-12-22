/**
 * th Worker: serves the nine th websites (1th–9th.my.id) from one Worker, one world per host name.
 * Static files (th.css, th.js) come from the assets binding; pages, metadata and artwork are generated here on request and
 * cached by the CDN. No database, no secrets: buying happens in the visitor's wallet against the website contract.
 */
import ALAMAT from './alamat.json' with { type: 'json' };
import { HARGA_USDC, gambar, hargaUsdc, letak, metadata, metadataKontrak, sah, situsDari } from './inti.mjs';
import { beranda, halamanAula, halamanGaleri, halamanMahakarya, halamanNft, lambang } from './halaman.mjs';

const RPC = 'https://mainnet.base.org';
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const json = (o, status = 200, cache = 'no-store') => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache, 'access-control-allow-origin': '*' } });
const html = (h, cache = 'public, max-age=300') => new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': cache, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' } });
const svg = (s) => new Response(s, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'" } });
const tidakAda = () => new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });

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

    if (jalur === '/') return html(beranda(s, lang, kontrak));
    if ((m = jalur.match(/^\/galeri\/(10|[1-9])$/))) return html(halamanGaleri(s, lang, Number(m[1])));
    if ((m = jalur.match(/^\/aula\/(\d{1,2})$/))) return html(halamanAula(s, lang, Number(m[1]), Math.floor(Date.now() / 86_400_000)), 'public, max-age=600');
    if (jalur === '/mahakarya') return html(halamanMahakarya(s, lang));
    if ((m = jalur.match(/^\/nft\/(\d{1,10})\/lihat$/)) && sah(Number(m[1]))) return html(halamanNft(s, lang, Number(m[1]), kontrak));
    if ((m = jalur.match(/^\/nft\/(\d{1,10})$/)) && sah(Number(m[1]))) return json(metadata(s, Number(m[1]), { kontrak }), 200, 'public, max-age=86400');
    if ((m = jalur.match(/^\/gambar\/(\d{1,10})\.svg$/)) && sah(Number(m[1]))) return svg(gambar(s, Number(m[1])));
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
