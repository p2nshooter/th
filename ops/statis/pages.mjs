/**
 * API Cloudflare untuk axto.io statis (lihat museum.mjs). Hanya akun axto.io (secret CLOUDFLARE_*) — akun lama tidak
 * dipakai lagi (pemilik, 7 Des 2026). Kunci hanya dikirim ke api.cloudflare.com dan tidak pernah dicetak.
 *
 *   node ops/statis/pages.mjs proyek   → proyek Pages axto-io ada, tanggal kompatibilitas, fail open
 *   node ops/statis/pages.mjs sama H   → sama=ya bila terbitan produksi terakhir ber-hash H (lewati deploy)
 *   node ops/statis/pages.mjs cek      → <proyek>.pages.dev melayani halaman, aset & fungsi
 *   node ops/statis/pages.mjs domain   → axto.io & www.axto.io dilepas dari worker jembatan, dipasang ke Pages (CNAME
 *                                        tersembunyi-proksi), www → axto.io 301, lalu cek https://axto.io hidup
 *   node ops/statis/pages.mjs lalu     → pemakaian jatah Workers/Pages Functions hari ini + jalur & agen yang paling banyak
 *                                        meminta axto.io (3 jam terakhir) — dasar keputusan jalur crawler
 *   node ops/statis/pages.mjs potret D → model portraits uploaded in the admin desk (private bucket, potret/*.webp) are
 *                                        copied to D/<model>/<pose>.webp, so the museum serves them as static files (free,
 *                                        never limited by the daily function quota). They are never committed to the repo.
 *   node ops/statis/pages.mjs batas    → aturan batas laju GRATIS zona axto.io (1 aturan di paket Free: hanya jalur, per IP,
 *                                        10 dtk) untuk metadata koleksi model yang diserbu OpenSea + aturan WAF kustom gratis
 *                                        yang menahan crawler AI/SEO di jalur dinamis, supaya jatah fungsi gratis 100 rb/hari
 *                                        cukup untuk pengunjung & portal. Diblokir di tepi = gratis.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { CRAWLER, JALUR_DINAMIS } from './crawler.mjs';
import { ADS_BARIS } from './adsense.mjs';

// another static site reuses this script with PAGES_PROYEK / PAGES_ZONA / PAGES_WAJIB
const PROYEK = process.env.PAGES_PROYEK || 'axto-io';
const ZONA = process.env.PAGES_ZONA || 'axto.io';
const HOST = [ZONA, `www.${ZONA}`];
const WAJIB = (process.env.PAGES_WAJIB || '/,/collections/').split(',');
const PERIKSA = (process.env.PAGES_PERIKSA ?? '/about/,/katalog.json,/sitemap.xml,/robots.txt,/ads.txt').split(',').filter(Boolean);
// AdSense axto.io (pemilik, 16 Des 2026): /ads.txt wajib memuat baris penerbit — AdSense memverifikasi situs dari berkas ini
const ADS_WAJIB = ZONA === 'axto.io' ? ADS_BARIS : '';
const BARU = { acc: process.env.CLOUDFLARE_ACCOUNT_ID, key: process.env.CLOUDFLARE_API_KEY, email: process.env.CLOUDFLARE_EMAIL };
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const galat = (j) => (j?.errors ?? []).map((e) => `${e.code ?? ''} ${e.message ?? ''}`.trim()).join('; ').replace(/[^\s@'"]+@[^\s@'"]+/g, '…@…');
const keluar = (k, v) => process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);

async function cf(akun, jalur, init = {}) {
  const r = await fetch(`https://api.cloudflare.com/client/v4${jalur}`, {
    ...init,
    headers: { 'X-Auth-Email': akun.email, 'X-Auth-Key': akun.key, ...(typeof init.body === 'string' ? { 'content-type': 'application/json' } : {}), ...(init.headers ?? {}) },
  });
  const t = await r.text();
  try {
    return { http: r.status, ...JSON.parse(t) };
  } catch {
    return { http: r.status, success: false, errors: [{ message: t.slice(0, 200) }] };
  }
}
const baru = (j, i) => cf(BARU, j, i);
async function cekUrl(url, harap = 200, coba = 1) {
  for (let i = 1; ; i += 1) {
    try {
      const r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'axto-statis/1' }, signal: AbortSignal.timeout(30_000) });
      const t = await r.text();
      if (r.status === harap || i >= coba) return { status: r.status, t, ct: r.headers.get('content-type') || '', loc: r.headers.get('location') || '' };
    } catch (e) {
      if (i >= coba) return { status: 0, t: String(e?.message ?? e), ct: '', loc: '' };
    }
    await tunggu(15_000);
  }
}

// portal member & admin axto.io (/api/akun/*): satu bucket R2 privat di akun yang sama (paket gratis), binding ANGGOTA
const R2_PORTAL = PROYEK === 'axto-io' ? (process.env.PAGES_R2 ?? 'ANGGOTA=axto-portal') : (process.env.PAGES_R2 ?? '');
const ikatanR2 = () => Object.fromEntries(R2_PORTAL.split(',').filter(Boolean).map((x) => x.split('=')).map(([b, n]) => [b, { name: n }]));
function konfig(buat = false) {
  // museum statis: tanpa variabel; ASAL lama (akun lama) dihapus dari proyek; hanya bucket portal yang terikat.
  // Proyek baru (kembaran axto.my.id) dibuat tanpa penghapusan variabel — tidak ada yang perlu dihapus.
  const c = { compatibility_date: '2025-09-01', fail_open: true, ...(buat ? {} : { env_vars: { ASAL: null } }), r2_buckets: ikatanR2() };
  return { production: c, preview: c };
}
async function bucketPortal() {
  for (const [, nama] of Object.entries(ikatanR2()).map(([b, v]) => [b, v.name])) {
    const g = await baru(`/accounts/${BARU.acc}/r2/buckets/${nama}`);
    if (g.success) continue;
    const c = await baru(`/accounts/${BARU.acc}/r2/buckets`, { method: 'POST', body: JSON.stringify({ name: nama }) });
    console.log(`bucket portal: ${c.success ? 'dibuat' : `GAGAL ${c.http} ${galat(c)}`}`);
  }
}

async function proyek() {
  await bucketPortal();
  let g = await baru(`/accounts/${BARU.acc}/pages/projects/${PROYEK}`);
  if (!g.success) {
    const c = await baru(`/accounts/${BARU.acc}/pages/projects`, { method: 'POST', body: JSON.stringify({ name: PROYEK, production_branch: 'main', deployment_configs: konfig(true) }) });
    console.log(`buat proyek Pages ${PROYEK}: ${c.success ? 'ok' : `GAGAL ${c.http} ${galat(c)}`}`);
    if (!c.success) throw new Error('proyek Pages tidak bisa dibuat');
  } else {
    const p = await baru(`/accounts/${BARU.acc}/pages/projects/${PROYEK}`, { method: 'PATCH', body: JSON.stringify({ deployment_configs: konfig() }) });
    console.log(`perbarui konfigurasi proyek ${PROYEK}: ${p.success ? 'ok' : `GAGAL ${p.http} ${galat(p)}`}`);
  }
  g = await baru(`/accounts/${BARU.acc}/pages/projects/${PROYEK}`);
  const pc = g.result?.deployment_configs?.production ?? {};
  console.log(`proyek: ${g.result?.subdomain} · cabang produksi ${g.result?.production_branch} · env ${Object.keys(pc.env_vars ?? {}).join(',') || '-'} · R2 ${Object.keys(pc.r2_buckets ?? {}).join(',') || '-'} · fail_open ${pc.fail_open} · kompatibilitas ${pc.compatibility_date}`);
  console.log(`domain proyek: ${(g.result?.domains ?? []).join(', ') || '-'}`);
}

async function sama(hash) {
  const d = await baru(`/accounts/${BARU.acc}/pages/projects/${PROYEK}/deployments?env=production&per_page=5`);
  const pesan = (d.result ?? []).map((x) => x.deployment_trigger?.metadata?.commit_message ?? '');
  const ya = Boolean(hash) && pesan[0] === `statis:${hash}`;
  console.log(`terbitan terakhir: ${pesan[0] || '-'} → ${ya ? 'sama, deploy dilewati' : 'berubah, diterbitkan'}`);
  keluar('sama', ya ? 'ya' : 'tidak');
}

async function cekSitus(akar) {
  // museum statis (ops/statis/museum.mjs): beranda & koleksi wajib HTML; /ads.txt wajib memuat baris AdSense (16 Des 2026)
  const wajib = WAJIB;
  const uji = [...wajib, ...PERIKSA];
  let gagalWajib = 0;
  for (const p of uji) {
    const r = await cekUrl(akar + p, 200, wajib.includes(p) || (ADS_WAJIB && p === '/ads.txt') ? 4 : 1);
    console.log(`  ${akar}${p} → ${r.status} ${r.ct.split(';')[0]}`);
    if (wajib.includes(p) && (r.status !== 200 || !/<html/i.test(r.t))) gagalWajib += 1;
    if (ADS_WAJIB && p === '/ads.txt' && (r.status !== 200 || !r.t.split(/\r?\n/).includes(ADS_WAJIB))) { console.log('  ::error::/ads.txt tidak memuat baris AdSense'); gagalWajib += 1; }
  }
  return gagalWajib === 0;
}

async function cek() {
  const g = await baru(`/accounts/${BARU.acc}/pages/projects/${PROYEK}`);
  const sub = g.result?.subdomain;
  if (!sub) throw new Error('proyek Pages belum ada');
  if (!(await cekSitus(`https://${sub}`))) throw new Error(`${sub} belum melayani halaman wajib`);
}

async function domain() {
  const g = await baru(`/accounts/${BARU.acc}/pages/projects/${PROYEK}`);
  const target = g.result?.subdomain;
  if (!target) throw new Error('proyek Pages belum ada');
  const z = (await baru(`/zones?name=${ZONA}&account.id=${BARU.acc}`)).result?.[0];
  if (!z) throw new Error(`zona ${ZONA} tidak ada di akun ini`);
  console.log(`zona ${ZONA}: ${z.status} · paket ${z.plan?.name}`);
  if (!(await cekSitus(`https://${target}`))) throw new Error('Pages belum siap — domain TIDAK dipindah');

  // SSL: Pages butuh Full/Strict (Flexible membuat putaran pengalihan)
  const ssl = await baru(`/zones/${z.id}/settings/ssl`);
  console.log(`SSL zona: ${ssl.result?.value}`);
  if (['off', 'flexible'].includes(ssl.result?.value)) {
    const s = await baru(`/zones/${z.id}/settings/ssl`, { method: 'PATCH', body: JSON.stringify({ value: 'full' }) });
    console.log(`  → full: ${s.success ? 'ok' : `GAGAL ${galat(s)}`}`);
  }

  // 1) lepas dari Worker (custom domain & rute)
  const wd = (await baru(`/accounts/${BARU.acc}/workers/domains`)).result ?? [];
  for (const d of wd.filter((x) => HOST.includes(x.hostname))) {
    const r = await baru(`/accounts/${BARU.acc}/workers/domains/${d.id}`, { method: 'DELETE' });
    console.log(`lepas custom domain worker ${d.hostname} (${d.service}): ${r.success || r.http === 200 || r.http === 204 ? 'ok' : `GAGAL ${r.http} ${galat(r)}`}`);
  }
  const rt = (await baru(`/zones/${z.id}/workers/routes`)).result ?? [];
  const ruteZona = (x) => { const h = String(x.pattern).replace(/^\*\.?/, '').replace(/^www\./, ''); return h === ZONA || h.startsWith(`${ZONA}/`); };
  for (const r0 of rt.filter(ruteZona)) {
    const r = await baru(`/zones/${z.id}/workers/routes/${r0.id}`, { method: 'DELETE' });
    console.log(`hapus rute worker ${r0.pattern} → ${r0.script}: ${r.success ? 'ok' : `GAGAL ${galat(r)}`}`);
  }
  await tunggu(5000);

  // 2) DNS: CNAME (proksi) ke <proyek>.pages.dev; MX/TXT tidak disentuh
  for (const host of HOST) {
    const rec = (await baru(`/zones/${z.id}/dns_records?name=${host}&per_page=100`)).result ?? [];
    console.log(`DNS ${host} sebelum: ${Object.entries(rec.reduce((a, r) => ({ ...a, [r.type]: (a[r.type] ?? 0) + 1 }), {})).map(([t, n]) => `${t}×${n}`).join(' ') || '-'}`); // jenis & jumlah saja
    const cocok = rec.find((r) => r.type === 'CNAME' && r.content === target);
    for (const r of rec.filter((x) => ['A', 'AAAA', 'CNAME'].includes(x.type) && x !== cocok)) {
      const d = await baru(`/zones/${z.id}/dns_records/${r.id}`, { method: 'DELETE' });
      console.log(`  hapus ${r.type}: ${d.success ? 'ok' : `GAGAL ${galat(d)}`}`);
    }
    if (!cocok) {
      const c = await baru(`/zones/${z.id}/dns_records`, { method: 'POST', body: JSON.stringify({ type: 'CNAME', name: host, content: target, proxied: true, ttl: 1, comment: `${ZONA} statis — Cloudflare Pages` }) });
      console.log(`  CNAME ${host} → ${target}: ${c.success ? 'ok' : `GAGAL ${galat(c)}`}`);
    } else if (!cocok.proxied) {
      const c = await baru(`/zones/${z.id}/dns_records/${cocok.id}`, { method: 'PATCH', body: JSON.stringify({ proxied: true }) });
      console.log(`  proksi CNAME ${host}: ${c.success ? 'ok' : `GAGAL ${galat(c)}`}`);
    }
  }

  // 3) custom domain Pages
  for (const host of HOST) {
    const c = await baru(`/accounts/${BARU.acc}/pages/projects/${PROYEK}/domains`, { method: 'POST', body: JSON.stringify({ name: host }) });
    console.log(`domain Pages ${host}: ${c.success ? 'ditambahkan' : galat(c)}`);
  }

  // 4) www → axto.io (Single Redirect, gratis, tanpa Worker)
  const jalur = `/zones/${z.id}/rulesets/phases/http_request_dynamic_redirect/entrypoint`;
  const aturan = {
    description: `www.${ZONA} → ${ZONA} (${ZONA} statis)`,
    expression: `(http.host eq "www.${ZONA}")`,
    action: 'redirect',
    action_parameters: { from_value: { status_code: 301, target_url: { expression: `concat("https://${ZONA}", http.request.uri.path)` }, preserve_query_string: true } },
    enabled: true,
  };
  const ep = await baru(jalur);
  if (ep.success && ep.result?.id) {
    if ((ep.result.rules ?? []).some((r) => r.description === aturan.description)) console.log('pengalihan www: sudah ada');
    else {
      const a = await baru(`/zones/${z.id}/rulesets/${ep.result.id}/rules`, { method: 'POST', body: JSON.stringify(aturan) });
      console.log(`pengalihan www: ${a.success ? 'ditambahkan' : `GAGAL ${galat(a)}`}`);
    }
  } else {
    const a = await baru(jalur, { method: 'PUT', body: JSON.stringify({ rules: [aturan] }) });
    console.log(`pengalihan www: ${a.success ? 'dibuat' : `GAGAL ${galat(a)}`}`);
  }

  // 5) tunggu aktif & sertifikat, lalu cek dari luar
  for (let i = 0; i < 24; i += 1) {
    const ds = (await baru(`/accounts/${BARU.acc}/pages/projects/${PROYEK}/domains`)).result ?? [];
    const st = HOST.map((h) => `${h}=${ds.find((d) => d.name === h)?.status ?? '?'}`).join(' ');
    console.log(`status domain Pages: ${st}`);
    if (HOST.every((h) => ds.find((d) => d.name === h)?.status === 'active')) break;
    await tunggu(20_000);
  }
  const hidup = await cekSitus(`https://${ZONA}`);
  const w = await cekUrl(`https://www.${ZONA}/id?uji=1`, 301, 3);
  console.log(`  https://www.${ZONA}/id?uji=1 → ${w.status} ${w.loc}`);
  if (!hidup) throw new Error(`https://${ZONA} belum melayani halaman — cek status domain di atas`);
  console.log(`${ZONA} hidup dari Cloudflare Pages`);
}

async function lalu() {
  const z = (await baru(`/zones?name=${ZONA}&account.id=${BARU.acc}`)).result?.[0];
  const kini = new Date();
  const hari = `${kini.toISOString().slice(0, 10)}T00:00:00Z`;
  const tigaJam = new Date(kini - 3 * 3600_000).toISOString();
  const gql = async (query, variables) => {
    const r = await baru('/graphql', { method: 'POST', body: JSON.stringify({ query, variables }) });
    if (r.errors?.length) console.log(`  (GraphQL: ${galat({ errors: r.errors })})`);
    return r.data?.viewer;
  };
  const a = await gql(`query($a:String!,$s:Time!,$t:Time!){viewer{accounts(filter:{accountTag:$a}){
    w:workersInvocationsAdaptive(limit:50,filter:{datetime_geq:$s,datetime_leq:$t}){sum{requests errors}dimensions{scriptName}}
    p:pagesFunctionsInvocationsAdaptiveGroups(limit:50,filter:{datetime_geq:$s,datetime_leq:$t}){sum{requests errors}dimensions{scriptName}}}}}`,
  { a: BARU.acc, s: hari, t: kini.toISOString() });
  const ak = a?.accounts?.[0] ?? {};
  const jumlah = (xs) => (xs ?? []).reduce((n, x) => n + (x.sum?.requests ?? 0), 0);
  console.log(`jatah hari ini (UTC, akun axto.io): Workers ${jumlah(ak.w)} · Pages Functions ${jumlah(ak.p)} · batas gratis 100.000`);
  for (const x of [...(ak.w ?? []), ...(ak.p ?? [])]) console.log(`  ${x.dimensions?.scriptName}: ${x.sum.requests} (galat ${x.sum.errors})`);
  if (!z) return;
  const v = await gql(`query($z:String!,$s:Time!,$t:Time!){viewer{zones(filter:{zoneTag:$z}){
    j:httpRequestsAdaptiveGroups(limit:5000,filter:{datetime_geq:$s,datetime_leq:$t},orderBy:[count_DESC]){count dimensions{clientRequestPath}}
    u:httpRequestsAdaptiveGroups(limit:15,filter:{datetime_geq:$s,datetime_leq:$t},orderBy:[count_DESC]){count dimensions{userAgent}}
    s:httpRequestsAdaptiveGroups(limit:10,filter:{datetime_geq:$s,datetime_leq:$t},orderBy:[count_DESC]){count dimensions{edgeResponseStatus}}}}}`,
  { z: z.id, s: tigaJam, t: kini.toISOString() });
  const zz = v?.zones?.[0] ?? {};
  const awalan = {};
  let total = 0;
  for (const r of zz.j ?? []) {
    const k = String(r.dimensions.clientRequestPath).split('/').slice(0, 3).join('/').replace(/\/\d+(\.\w+)?$/, '/N');
    awalan[k] = (awalan[k] ?? 0) + r.count;
    total += r.count;
  }
  console.log(`permintaan axto.io 3 jam terakhir (sampel ${total}): jalur teratas`);
  for (const [k, n] of Object.entries(awalan).sort((x, y) => y[1] - x[1]).slice(0, 30)) console.log(`  ${String(n).padStart(8)}  ${k}`);
  const kol = {};
  for (const r of zz.j ?? []) {
    const m = /^\/api\/(token|edition|contract)\/([^/]+)(?:\/(\d+))?/.exec(String(r.dimensions.clientRequestPath));
    if (!m) continue;
    const k = `${m[1]}/${m[2]}`;
    kol[k] ??= { n: 0, id: new Set() };
    kol[k].n += r.count;
    if (m[3]) kol[k].id.add(m[3]);
  }
  console.log('metadata per koleksi (permintaan · token berbeda dalam sampel):');
  for (const [k, o] of Object.entries(kol).sort((x, y) => y[1].n - x[1].n).slice(0, 40)) console.log(`  ${String(o.n).padStart(8)} · ${String(o.id.size).padStart(6)}  ${k}`);
  console.log('agen teratas:');
  for (const r of zz.u ?? []) console.log(`  ${String(r.count).padStart(8)}  ${String(r.dimensions.userAgent).slice(0, 110)}`);
  console.log(`status: ${(zz.s ?? []).map((r) => `${r.dimensions.edgeResponseStatus}=${r.count}`).join(' ')}`);
  const sejam = new Date(kini - 3600_000).toISOString();
  const ip = await gql(`query($z:String!,$s:Time!,$t:Time!){viewer{zones(filter:{zoneTag:$z}){
    httpRequestsAdaptiveGroups(limit:200,filter:{datetime_geq:$s,datetime_leq:$t,userAgent_like:"OpenSea%"},orderBy:[count_DESC]){count dimensions{clientIP}}}}}`,
  { z: z.id, s: sejam, t: kini.toISOString() });
  const baris = ip?.zones?.[0]?.httpRequestsAdaptiveGroups ?? [];
  const tot = baris.reduce((n, r) => n + r.count, 0);
  console.log(`OpenSea 1 jam terakhir: ${tot} permintaan dari ${baris.length} IP · teratas: ${baris.slice(0, 8).map((r) => `${String(r.dimensions.clientIP).split(/[.:]/).slice(0, 2).join('.')}…=${r.count}`).join(' ')}`);
  for (const [nama, mulai] of [['15 menit', 900_000], ['1 jam', 3600_000]]) {
    const st = await gql(`query($z:String!,$s:Time!,$t:Time!){viewer{zones(filter:{zoneTag:$z}){
      httpRequestsAdaptiveGroups(limit:20,filter:{datetime_geq:$s,datetime_leq:$t,clientRequestPath_like:"/api/token/model/%"},orderBy:[count_DESC]){count dimensions{edgeResponseStatus}}}}}`,
    { z: z.id, s: new Date(kini - mulai).toISOString(), t: kini.toISOString() });
    const bs = st?.zones?.[0]?.httpRequestsAdaptiveGroups ?? [];
    const blok = bs.filter((r) => r.dimensions.edgeResponseStatus === 429).reduce((n, r) => n + r.count, 0);
    const semua = bs.reduce((n, r) => n + r.count, 0);
    console.log(`metadata model ${nama} terakhir: ${semua} permintaan · 429 ${blok} · lolos ${semua - blok} (≈${Math.round(((semua - blok) * 86_400_000) / mulai)}/hari) · ${bs.map((r) => `${r.dimensions.edgeResponseStatus}=${r.count}`).join(' ')}`);
  }
  // Jalur yang memanggil fungsi Pages (= _routes.json include di bangun.mjs) dalam 30 menit terakhir → perkiraan per hari.
  const DIN = [/^\/api\//, /^\/internal\//, /^\/tokenlist\.json$/, /^\/(img|play|gpu|gplay|heroes|x|unduh)\//, /^\/mahakarya[2-6]?\//, /^\/(id|en)\/nft\//, /^\/(id|en)\/(member|admin)$/, /^\/id\/verifikasi\//, /^\/en\/verify\//, /^\/_d\//];
  const tiga0 = 1_800_000;
  const f = await gql(`query($z:String!,$s:Time!,$t:Time!){viewer{zones(filter:{zoneTag:$z}){
    httpRequestsAdaptiveGroups(limit:9000,filter:{datetime_geq:$s,datetime_leq:$t},orderBy:[count_DESC]){count dimensions{clientRequestPath edgeResponseStatus userAgent}}}}}`,
  { z: z.id, s: new Date(kini - tiga0).toISOString(), t: kini.toISOString() });
  const fb = f?.zones?.[0]?.httpRequestsAdaptiveGroups ?? [];
  const per = {};
  const agen = {};
  const pa = {};
  let fn = 0;
  let blok = 0;
  for (const r of fb) {
    const pth = String(r.dimensions.clientRequestPath);
    if (!DIN.some((x) => x.test(pth))) continue;
    if (r.dimensions.edgeResponseStatus === 429) { blok += r.count; continue; }
    // probe Early Hints Pages = subpermintaan internal Cloudflare, tidak sampai ke proyek (tidak memakai jatah)
    if (/early hints/i.test(String(r.dimensions.userAgent))) continue;
    fn += r.count;
    const k = pth.split('/').slice(0, 3).join('/');
    per[k] = (per[k] ?? 0) + r.count;
    const a = String(r.dimensions.userAgent).replace(/^Mozilla\/5\.0 \([^)]*\) AppleWebKit\/[\d.]+ \(KHTML, like Gecko\) (Chrome|Version)\/[\d.]+.*$/, 'peramban (Chrome/Safari)').replace(/^Mozilla\/5\.0 .*?compatible; ([\w-]+)\/.*$/, '$1').slice(0, 70);
    agen[a] = (agen[a] ?? 0) + r.count;
    const ka = `${k} ← ${a.slice(0, 40)}`;
    pa[ka] = (pa[ka] ?? 0) + r.count;
  }
  console.log(`fungsi Pages 30 menit terakhir (jalur dinamis, tanpa 429): ${fn} (≈${Math.round((fn * 86_400_000) / tiga0)}/hari; jatah 100.000) · diblokir batas laju ${blok}`);
  for (const [k, n] of Object.entries(per).sort((x, y) => y[1] - x[1]).slice(0, 20)) console.log(`  ${String(n).padStart(7)} (≈${String(Math.round((n * 86_400_000) / tiga0)).padStart(6)}/hari)  ${k}`);
  console.log('  agen pada jalur dinamis:');
  for (const [k, n] of Object.entries(agen).sort((x, y) => y[1] - x[1]).slice(0, 12)) console.log(`  ${String(n).padStart(7)}  ${k}`);
  console.log('  jalur ← agen:');
  for (const [k, n] of Object.entries(pa).sort((x, y) => y[1] - x[1]).slice(0, 25)) console.log(`  ${String(n).padStart(7)}  ${k}`);
}

/** Token yang diminta OpenSea untuk satu koleksi (24 jam terakhir, per jam) → berkas JSON [id…] (untuk metadata statis). */
async function idDiminta(kol, berkas) {
  const z = (await baru(`/zones?name=${ZONA}&account.id=${BARU.acc}`)).result?.[0];
  if (!z) throw new Error('zona tidak ada');
  const ids = new Set();
  const akhir = Date.now();
  for (let j = 0; j < 24; j += 1) {
    const t = new Date(akhir - j * 3600_000).toISOString();
    const s0 = new Date(akhir - (j + 1) * 3600_000).toISOString();
    const r = await baru('/graphql', { method: 'POST', body: JSON.stringify({ query: `query($z:String!,$s:Time!,$t:Time!,$p:String!){viewer{zones(filter:{zoneTag:$z}){
      httpRequestsAdaptiveGroups(limit:10000,filter:{datetime_geq:$s,datetime_lt:$t,clientRequestPath_like:$p}){count dimensions{clientRequestPath}}}}}`,
    variables: { z: z.id, s: s0, t, p: `/api/token/${kol}/%` } }) });
    if (r.errors?.length) { console.log(`  jam -${j}: ${galat({ errors: r.errors })}`); continue; }
    const rows = r.data?.viewer?.zones?.[0]?.httpRequestsAdaptiveGroups ?? [];
    for (const x of rows) { const m = /\/(\d+)$/.exec(x.dimensions.clientRequestPath); if (m) ids.add(Number(m[1])); }
    if (rows.length >= 10000) console.log(`  jam -${j}: 10000 baris (terpotong)`);
  }
  const daftar = [...ids].sort((a, b) => a - b);
  const ed = {};
  for (const i of daftar) { const e = Math.floor((i - 1) / 10_000_000) + 1; ed[e] = (ed[e] ?? 0) + 1; }
  console.log(`${kol}: ${daftar.length} token berbeda diminta (24 jam) · min ${daftar[0]} · maks ${daftar.at(-1)} · per edisi ${JSON.stringify(ed)}`);
  if (berkas) (await import('node:fs')).writeFileSync(berkas, JSON.stringify(daftar));
}

/**
 * Batas laju gratis (paket Free: 1 aturan, ekspresi hanya jalur/bot terverifikasi, karakteristik IP + pusat data, periode
 * 10 dtk, blokir 10 dtk). Sasaran: /api/token/model/* — 85 % permintaan axto.io (OpenSea, 3 IP, ±27 rb/jam). Permintaan
 * yang diblokir aturan ini berhenti di tepi Cloudflare: tidak memakai jatah fungsi Pages/Workers, tanpa biaya.
 */
const BATAS_DESK = 'axto.io statis: metadata model (OpenSea) — jaga jatah fungsi gratis';
async function batas() {
  const z = (await baru(`/zones?name=${ZONA}&account.id=${BARU.acc}`)).result?.[0];
  if (!z) throw new Error(`zona ${ZONA} tidak ada di akun ini`);
  const per = Math.max(1, Math.min(50, Number(process.env.BATAS_PER_10_DETIK || 1)));
  const jalur = `/zones/${z.id}/rulesets/phases/http_ratelimit/entrypoint`;
  const ekspresi = [
    '(starts_with(http.request.uri.path, "/api/token/model/"))',
    '(http.request.uri.path wildcard "/api/token/model/*")',
    '(http.request.uri.path contains "/api/token/model/")',
  ];
  const ep = await baru(jalur);
  const ada = ep.success ? (ep.result?.rules ?? []) : [];
  console.log(`entrypoint http_ratelimit: ${ep.success ? `ada (${ada.length} aturan: ${ada.map((r) => r.description).join(' | ') || '-'})` : `belum ada (${ep.http})`}`);
  const lama = ada.find((r) => r.description === BATAS_DESK);
  for (const ex of ekspresi) {
    const aturan = {
      description: BATAS_DESK,
      expression: ex,
      action: 'block',
      ratelimit: { characteristics: ['cf.colo.id', 'ip.src'], period: 10, requests_per_period: per, mitigation_timeout: 10 },
      enabled: true,
    };
    let r;
    if (lama) r = await baru(`/zones/${z.id}/rulesets/${ep.result.id}/rules/${lama.id}`, { method: 'PATCH', body: JSON.stringify(aturan) });
    else if (ep.success && ep.result?.id) {
      if (ada.length) console.log('  paket Free hanya 1 aturan batas laju — aturan lain di atas dibiarkan; bila gagal, putuskan dulu');
      r = await baru(`/zones/${z.id}/rulesets/${ep.result.id}/rules`, { method: 'POST', body: JSON.stringify(aturan) });
    } else r = await baru(jalur, { method: 'PUT', body: JSON.stringify({ rules: [aturan] }) });
    console.log(`aturan ${lama ? 'diperbarui' : 'dipasang'} [${ex}] ${per}/10 dtk per IP: ${r.success ? 'ok' : `GAGAL ${r.http} ${galat(r)}`}`);
    if (r.success) {
      const cek = await baru(jalur);
      const a = (cek.result?.rules ?? []).find((x) => x.description === BATAS_DESK);
      console.log(`  terpasang: ${a ? `${a.enabled ? 'aktif' : 'MATI'} · ${a.expression} · ${JSON.stringify(a.ratelimit)}` : 'TIDAK DITEMUKAN'}`);
      await waf(z);
      return;
    }
  }
  throw new Error('aturan batas laju tidak bisa dipasang (lihat galat di atas)');
}

/**
 * Aturan WAF kustom GRATIS (paket Free: 5 aturan): crawler AI/SEO (GPTBot ±54 rb/hari, CCBot, Bytespider, Ahrefs, …)
 * diblokir HANYA di jalur dinamis (halaman NFT per token, pemutar, gambar generatif, verifikasi, API). Halaman statis
 * tetap boleh dirayapi (SEO tetap). robots.txt memuat larangan yang sama (bangun.mjs) — aturan ini menegakkannya
 * seketika, di tepi, tanpa memakai jatah fungsi. OpenSea & Googlebot tidak tersentuh.
 */
const WAF_DESK = 'axto.io statis: crawler AI/SEO dilarang di jalur dinamis (hemat jatah fungsi gratis)';
async function waf(z) {
  const jalur = `/zones/${z.id}/rulesets/phases/http_request_firewall_custom/entrypoint`;
  const aturan = {
    description: WAF_DESK,
    expression: `(${CRAWLER.map((a) => `http.user_agent contains "${a}"`).join(' or ')}) and (${JALUR_DINAMIS.map((j) => `starts_with(http.request.uri.path, "${j}")`).join(' or ')})`,
    action: 'block',
    enabled: true,
  };
  const ep = await baru(jalur);
  const ada = ep.success ? (ep.result?.rules ?? []) : [];
  const lama = ada.find((r) => r.description === WAF_DESK);
  let r;
  if (lama) r = await baru(`/zones/${z.id}/rulesets/${ep.result.id}/rules/${lama.id}`, { method: 'PATCH', body: JSON.stringify(aturan) });
  else if (ep.success && ep.result?.id) r = await baru(`/zones/${z.id}/rulesets/${ep.result.id}/rules`, { method: 'POST', body: JSON.stringify(aturan) });
  else r = await baru(jalur, { method: 'PUT', body: JSON.stringify({ rules: [aturan] }) });
  console.log(`aturan WAF crawler (${CRAWLER.length} agen × ${JALUR_DINAMIS.length} jalur) ${lama ? 'diperbarui' : 'dipasang'}: ${r.success ? 'ok' : `GAGAL ${r.http} ${galat(r)}`}`);
  if (!r.success) throw new Error('aturan WAF crawler gagal dipasang');
  const cek = (await baru(jalur)).result?.rules ?? [];
  console.log(`  aturan WAF kustom zona (${cek.length}/5 paket Free): ${cek.map((x) => `${x.enabled ? '●' : '○'} ${x.description}`).join(' | ')}`);
}

async function potretSalin(dir) {
  if (!dir) throw new Error('potret: folder tujuan?');
  const bucket = (R2_PORTAL.split('=')[1] || '').trim();
  if (!bucket || !BARU.acc) { console.log('potret: tidak ada bucket portal'); return; }
  const l = await baru(`/accounts/${BARU.acc}/r2/buckets/${bucket}/objects?prefix=potret/&per_page=100`);
  if (!l.success) { console.log(`potret: daftar gagal (${l.http} ${galat(l)})`); return; }
  const kunci = (l.result ?? []).map((o) => o.key).filter((k) => /^potret\/[a-z0-9-]{1,24}\/p\d{1,2}\.webp$/.test(k));
  let n = 0;
  for (const k of kunci) {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${BARU.acc}/r2/buckets/${bucket}/objects/${k}`, { headers: { 'X-Auth-Email': BARU.email, 'X-Auth-Key': BARU.key } });
    const b = new Uint8Array(await r.arrayBuffer());
    // only real WebP images under 200 KB
    if (!r.ok || b.length > 200_000 || String.fromCharCode(...b.subarray(0, 4)) !== 'RIFF' || String.fromCharCode(...b.subarray(8, 12)) !== 'WEBP') continue;
    const tujuan = join(dir, k.slice('potret/'.length));
    mkdirSync(dirname(tujuan), { recursive: true });
    writeFileSync(tujuan, b);
    n += 1;
  }
  console.log(`potret: ${n} dari ${kunci.length} berkas siap ditampilkan`);
}

// Sealed channel for the admin desk's 2FA key. The first run makes a one-time RSA key: its private half is kept only in the
// portal's private bucket, its public half is printed. The 2FA key then arrives encrypted with that public half
// (ops/statis/segel/admin-2fa.enc); the next run opens it, stores it in the private bucket and deletes the private half.
// Nothing readable is ever printed or committed.
async function segel() {
  const bucket = (R2_PORTAL.split('=')[1] || '').trim();
  if (!bucket) throw new Error('segel: tidak ada bucket portal');
  const o = (k, init = {}) => fetch(`https://api.cloudflare.com/client/v4/accounts/${BARU.acc}/r2/buckets/${bucket}/objects/${encodeURIComponent(k)}`, { ...init, headers: { 'X-Auth-Email': BARU.email, 'X-Auth-Key': BARU.key, ...(init.headers ?? {}) } });
  const DIR = 'ops/statis/segel';
  const r = await o('sistem/segel-priv.json');
  let priv = r.ok ? await r.json().catch(() => null) : null;
  const ada = (f) => existsSync(`${DIR}/${f}`);
  if (priv?.d && (ada('admin-2fa.enc') || ada('berkas.enc'))) {
    const k = await crypto.subtle.importKey('jwk', priv, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);
    const buka = async (b64) => { try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, k, Buffer.from(b64, 'base64'))); } catch { throw new Error('segel: berkas tidak bisa dibuka dengan kunci ini'); } };
    if (ada('admin-2fa.enc')) {
      const totp = new TextDecoder().decode(await buka(readFileSync(`${DIR}/admin-2fa.enc`, 'utf8').trim())).toUpperCase().replace(/[\s=-]/g, '');
      if (!/^[A-Z2-7]{16,128}$/.test(totp)) throw new Error('segel: isinya bukan kunci 2FA');
      const w = await o('sistem/admin-2fa.json', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ totp, dari: 'pemilik', dipasang: new Date().toISOString() }) });
      if (!w.ok) throw new Error(`segel: 2FA admin gagal ditulis (${w.status})`);
      console.log('segel: 2FA admin terpasang');
    }
    if (ada('berkas.enc')) {
      // files too large for RSA alone: an AES-256-GCM key sealed with the one-time RSA key, then the files with that key
      const j = JSON.parse(readFileSync(`${DIR}/berkas.enc`, 'utf8'));
      const aes = await crypto.subtle.importKey('raw', await buka(j.kunci), { name: 'AES-GCM' }, false, ['decrypt']);
      let isi;
      try { isi = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(j.iv, 'base64') }, aes, Buffer.from(j.data, 'base64')))); } catch { throw new Error('segel: berkas rusak'); }
      let n = 0;
      for (const [nama, b64] of Object.entries(isi)) {
        const byte = Buffer.from(b64, 'base64');
        // only portrait images of the known shape, each under 200 KB
        if (!/^potret\/[a-z0-9-]{1,24}\/p\d{1,2}\.webp$/.test(nama) || byte.length > 200_000 || byte.toString('latin1', 0, 4) !== 'RIFF' || byte.toString('latin1', 8, 12) !== 'WEBP') throw new Error('segel: isi berkas tidak dikenal');
        const w = await o(nama, { method: 'PUT', headers: { 'content-type': 'image/webp' }, body: byte });
        if (!w.ok) throw new Error(`segel: berkas gagal ditulis (${w.status})`);
        n += 1;
      }
      console.log(`segel: ${n} berkas terpasang`);
    }
    await o('sistem/segel-priv.json', { method: 'DELETE' });
    console.log('segel: kunci sekali pakai dihapus');
    return;
  }
  if (!priv?.d) {
    const pasang = await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
    priv = await crypto.subtle.exportKey('jwk', pasang.privateKey);
    const w = await o('sistem/segel-priv.json', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(priv) });
    if (!w.ok) throw new Error(`segel: kunci sekali pakai gagal disimpan (${w.status})`);
  }
  console.log(`segel publik: ${JSON.stringify({ kty: 'RSA', n: priv.n, e: priv.e, alg: 'RSA-OAEP-256' })}`);
}

const perintah = process.argv[2];
const tugas = { proyek, sama: () => sama(process.argv[3]), potret: () => potretSalin(process.argv[3]), segel, cek, domain, lalu, batas, ids: () => idDiminta(process.argv[3], process.argv[4]) }[perintah];
if (!tugas) {
  console.error('perintah: proyek | sama <hash> | potret <folder> | segel | cek | domain | lalu | batas | ids <koleksi> [berkas]');
  process.exit(2);
}
if (!BARU.key || !BARU.email || !BARU.acc) {
  console.error('::error::secret CLOUDFLARE_* belum lengkap');
  process.exit(1);
}
tugas().catch((e) => {
  console.error(`::error::${String(e?.message ?? e)}`);
  process.exit(1);
});
