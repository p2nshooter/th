/**
 * Moves one th domain from its old static Pages project to the th Worker (owner, 22 Dec 2026: "situs th masih begini aja").
 * Env: CLOUDFLARE_* (this repository's own account), ZONA (e.g. 1th.my.id), PROYEK (the old Pages project), WORKER (service).
 * The Pages project itself is kept untouched, so going back is one run of `ops/statis/pages.mjs domain`.
 * Order: check the Worker answers for this domain → remove the Pages custom domain and the apex A/AAAA/CNAME records →
 * attach the Worker custom domain → wait until https://<domain>/api/sehat answers from the Worker. Logs show no secret.
 */
const AKUN = { acc: process.env.CLOUDFLARE_ACCOUNT_ID, key: process.env.CLOUDFLARE_API_KEY, email: process.env.CLOUDFLARE_EMAIL };
const ZONA = process.env.ZONA;
const PROYEK = process.env.PROYEK;
const WORKER = process.env.WORKER || 'th';
const URL_WORKER = process.env.URL_WORKER; // https://th.<sub>.workers.dev
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const galat = (j) => (j?.errors ?? []).map((e) => `${e.code ?? ''} ${e.message ?? ''}`.trim()).join('; ').replace(/[^\s@'"]+@[^\s@'"]+/g, '…@…');

async function cf(jalur, init = {}) {
  const r = await fetch(`https://api.cloudflare.com/client/v4${jalur}`, {
    ...init,
    headers: { 'X-Auth-Email': AKUN.email, 'X-Auth-Key': AKUN.key, ...(typeof init.body === 'string' ? { 'content-type': 'application/json' } : {}) },
  });
  const t = await r.text();
  try { return { http: r.status, ...JSON.parse(t) }; } catch { return { http: r.status, success: false, errors: [{ message: t.slice(0, 200) }] }; }
}
async function sehat(url) {
  try {
    const r = await fetch(url, { headers: { 'cache-control': 'no-cache' } });
    if (r.status !== 200) return null;
    return await r.json();
  } catch { return null; }
}

if (!ZONA || !PROYEK || !AKUN.acc) throw new Error('ZONA, PROYEK dan secret Cloudflare wajib ada');
// 0) the Worker must already serve this domain's world
const w = await sehat(`${URL_WORKER}/api/sehat?situs=${ZONA}`);
if (w?.situs !== ZONA) throw new Error(`Worker belum melayani ${ZONA}: domain TIDAK dipindah`);
console.log(`Worker siap untuk ${ZONA} (kontrak aktif: ${w.aktif})`);

const z = (await cf(`/zones?name=${ZONA}&account.id=${AKUN.acc}`)).result?.[0];
if (!z) throw new Error(`zona ${ZONA} tidak ada di akun ini`);

// already on the Worker?
const ada = ((await cf(`/accounts/${AKUN.acc}/workers/domains`)).result ?? []).find((d) => d.hostname === ZONA);
if (ada?.service === WORKER) console.log(`${ZONA} sudah memakai Worker ${WORKER}`);
else {
  // 1) Pages custom domain off (the project and its files stay)
  const pd = await cf(`/accounts/${AKUN.acc}/pages/projects/${PROYEK}/domains/${ZONA}`, { method: 'DELETE' });
  console.log(`lepas domain Pages ${ZONA}: ${pd.success || pd.http === 404 ? 'ok' : `GAGAL ${pd.http} ${galat(pd)}`}`);
  // 2) apex A/AAAA/CNAME off (MX/TXT untouched); the Worker custom domain makes its own record
  const rec = (await cf(`/zones/${z.id}/dns_records?name=${ZONA}&per_page=100`)).result ?? [];
  for (const r of rec.filter((x) => ['A', 'AAAA', 'CNAME'].includes(x.type))) {
    const d = await cf(`/zones/${z.id}/dns_records/${r.id}`, { method: 'DELETE' });
    console.log(`  hapus ${r.type} ${ZONA}: ${d.success ? 'ok' : `GAGAL ${galat(d)}`}`);
  }
  await tunggu(3000);
  // 3) Worker custom domain
  let ok = false;
  for (let i = 0; i < 4 && !ok; i++) {
    const c = await cf(`/accounts/${AKUN.acc}/workers/domains`, { method: 'PUT', body: JSON.stringify({ hostname: ZONA, service: WORKER, zone_id: z.id, environment: 'production' }) });
    ok = Boolean(c.success);
    console.log(`custom domain Worker ${ZONA}: ${ok ? 'ok' : `GAGAL ${c.http} ${galat(c)}`}`);
    if (!ok) await tunggu(10_000);
  }
  if (!ok) throw new Error(`${ZONA}: Worker gagal dipasang — jalankan pages.mjs domain untuk kembali ke Pages`);
}

// 4) live from the Worker
for (let i = 0; i < 30; i++) {
  const s = await sehat(`https://${ZONA}/api/sehat?t=${Date.now()}`);
  if (s?.situs === ZONA) { console.log(`${ZONA} hidup dari Worker ${WORKER} (kontrak aktif: ${s.aktif})`); process.exit(0); }
  await tunggu(10_000);
}
throw new Error(`${ZONA} belum menjawab dari Worker setelah 5 menit`);
