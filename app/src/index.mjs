/**
 * th Worker: serves the nine th websites (1th–9th.my.id) from one Worker, one world per host name.
 * Static files (th.css, th.js) come from the assets binding; pages, metadata, artwork and quotes come from here.
 * Secrets: KUTIPAN_KUNCI (quote signing key of the treasury). Nothing secret is ever logged or returned.
 */
import ALAMAT from './alamat.json' with { type: 'json' };
import { gambar, hargaUsdc, letak, metadata, metadataKontrak, sah, situsDari } from './inti.mjs';
import { beranda, halamanAula, halamanGaleri, halamanMahakarya, halamanNft, lambang } from './halaman.mjs';
import { G_BAWAAN, MASA_KUTIPAN, USDC, hargaEth, sudahAda, tandaTangani, weiDariUsdc } from './kutipan.mjs';

const RPC = 'https://mainnet.base.org';
const json = (o, status = 200, cache = 'no-store') => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache, 'access-control-allow-origin': '*' } });
const html = (h, cache = 'public, max-age=300') => new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': cache, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' } });
const svg = (s) => new Response(s, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'" } });
const tidakAda = () => new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });

export const kontrakSitus = (s) => ALAMAT.situs?.[s.domain] ?? null;

/** a quote the buyer signs nothing for: the Worker signs it, the buyer's wallet pays it to the treasury */
async function kutipan(request, env, s) {
  const kontrak = kontrakSitus(s);
  if (!kontrak) return json({ galat: 'belum dibuka' }, 409);
  if (!env.KUTIPAN_KUNCI) return json({ galat: 'penjualan belum siap' }, 503);
  let b;
  try { b = await request.json(); } catch { return json({ galat: 'badan tidak sah' }, 400); }
  const pembeli = String(b?.pembeli ?? '');
  const nomor = Number(b?.nomor);
  const mata = b?.mata === 'eth' ? 'eth' : b?.mata === 'usdc' ? 'usdc' : null;
  if (!/^0x[0-9a-fA-F]{40}$/.test(pembeli) || !sah(nomor) || !mata) return json({ galat: 'permintaan tidak sah' }, 400);
  const [ada] = await sudahAda(env.RPC_URL || RPC, kontrak, [nomor]);
  if (ada) return json({ galat: 'sudah terjual' }, 409);
  const usdc = hargaUsdc(nomor);
  let harga = usdc;
  let eth = null;
  if (mata === 'eth') {
    eth = await hargaEth(env.RPC_URL || RPC);
    harga = weiDariUsdc(usdc, eth.harga8);
  }
  const nonce = BigInt(`0x${[...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('')}`);
  const k = { pembeli, galeri: kontrak, nomor, harga, eth: mata === 'eth', g: G_BAWAAN, v: 0, gift: false, batas: Math.floor(Date.now() / 1000) + MASA_KUTIPAN, nonce };
  const tanda = tandaTangani(env.KUTIPAN_KUNCI, ALAMAT.kas, k);
  return json({
    kas: ALAMAT.kas, usdc: USDC, kutipan: { ...k, nomor: String(nomor), harga: harga.toString(), nonce: nonce.toString() }, tandaTangan: tanda,
    hargaUsd: (usdc / 1_000_000n).toString(), ...(eth ? { hargaEthUsd: (Number(eth.harga8) / 1e8).toFixed(2) } : {}),
  });
}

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
    if (jalur === '/api/situs') return json({ domain: s.domain, brand: s.brand, kontrak, kas: ALAMAT.kas, rpc: 'https://mainnet.base.org' }, 200, 'public, max-age=300');
    if ((m = jalur.match(/^\/api\/harga\/(\d{1,10})$/)) && sah(Number(m[1]))) {
      const n = Number(m[1]);
      return json({ nomor: n, letak: letak(n), usdc: hargaUsdc(n).toString() }, 200, 'public, max-age=86400');
    }
    if (jalur === '/api/kutipan' && request.method === 'POST') {
      try { return await kutipan(request, env, s); } catch (e) { return json({ galat: String(e?.message ?? e).slice(0, 120) }, 502); }
    }
    if (jalur === '/api/sehat') {
      // health check for the deploy smoke test: whether the signing key is set (never the key)
      return json({ ok: true, situs: s.domain, kunci: Boolean(env.KUTIPAN_KUNCI) });
    }
    if (jalur === '/robots.txt') return new Response(`User-agent: *\nAllow: /\nSitemap: https://${s.domain}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain' } });
    if (jalur === '/sitemap.xml') {
      const u = ['/', '/mahakarya', ...s.galeri.map((_, i) => `/galeri/${i + 1}`), ...Array.from({ length: 100 }, (_, i) => `/aula/${i}`)];
      return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u.map((p) => `<url><loc>https://${s.domain}${p}</loc></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml' } });
    }
    return env.ASSETS ? env.ASSETS.fetch(request) : tidakAda();
  },
};
