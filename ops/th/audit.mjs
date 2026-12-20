// Read-only audit of the Cloudflare account that belongs to THIS repository (Master AXTO v2, Phase 0 / A.1 §8A).
// It prints names, counts and statuses only: never a key, a token, an e-mail address, an account name or an id.
const AKUN = { acc: process.env.CLOUDFLARE_ACCOUNT_ID, key: process.env.CLOUDFLARE_API_KEY, email: process.env.CLOUDFLARE_EMAIL };
const DOMAIN = ['1th.my.id', '2th.my.id', '3th.my.id', '4th.my.id', '5th.my.id', '6th.my.id', '7th.my.id', '8th.my.id', '9th.my.id', 'rebuy.my.id'];

async function cf(jalur) {
  const r = await fetch(`https://api.cloudflare.com/client/v4${jalur}`, { headers: { 'X-Auth-Email': AKUN.email, 'X-Auth-Key': AKUN.key } });
  const t = await r.text();
  try { return { http: r.status, ...JSON.parse(t) }; } catch { return { http: r.status, success: false, errors: [{ message: t.slice(0, 120) }] }; }
}
const galat = (j) => (j.errors ?? []).map((e) => `${e.code ?? ''} ${e.message ?? ''}`.trim()).join('; ').replace(/[^\s@'"]+@[^\s@'"]+/g, '…@…');
const daftar = (j) => (Array.isArray(j.result) ? j.result : j.result?.buckets ?? j.result?.items ?? []);

async function bagian(judul, jalur, baris) {
  const j = await cf(jalur);
  if (!j.success) { console.log(`${judul}: GAGAL ${j.http} ${galat(j)}`); return []; }
  const d = daftar(j);
  console.log(`${judul}: ${d.length}`);
  for (const x of d.slice(0, 60)) console.log(`  ${baris(x)}`);
  return d;
}

async function utama() {
  if (!AKUN.acc || !AKUN.key || !AKUN.email) { console.log('secret CLOUDFLARE_* tidak lengkap'); process.exit(1); }
  const uji = await cf('/user/tokens/verify');
  const kunci = await cf(`/accounts/${AKUN.acc}/pages/projects`);
  console.log(`kredensial berfungsi untuk akun ini: ${kunci.success ? 'ya' : `TIDAK (${kunci.http} ${galat(kunci)})`}`);
  void uji;
  const zona = await bagian('zona di akun ini', `/zones?account.id=${AKUN.acc}&per_page=50`, (z) => `${z.name} · ${z.status} · paket ${z.plan?.name ?? '-'} · NS ${(z.name_servers ?? []).map((n) => n.split('.')[0]).join(',')}`);
  for (const d of DOMAIN) {
    const z = zona.find((x) => x.name === d);
    if (!z) { console.log(`DNS ${d}: zona TIDAK ada di akun ini`); continue; }
    const rec = (await cf(`/zones/${z.id}/dns_records?per_page=100`)).result ?? [];
    const jenis = Object.entries(rec.reduce((a, r) => ({ ...a, [r.type]: (a[r.type] ?? 0) + 1 }), {})).map(([t, n]) => `${t}×${n}`).join(' ') || '-';
    const web = rec.filter((r) => ['A', 'AAAA', 'CNAME'].includes(r.type) && (r.name === d || r.name === `www.${d}`)).map((r) => `${r.name === d ? '@' : 'www'} ${r.type}→${r.content}${r.proxied ? ' (proksi)' : ''}`);
    console.log(`DNS ${d}: ${jenis} | web: ${web.join('; ') || '-'}`);
  }
  await bagian('proyek Pages', `/accounts/${AKUN.acc}/pages/projects`, (p) => `${p.name} · ${p.subdomain} · domain ${(p.domains ?? []).join(',') || '-'} · terbitan terakhir ${p.latest_deployment?.created_on?.slice(0, 16) ?? '-'}`);
  await bagian('Workers', `/accounts/${AKUN.acc}/workers/scripts`, (w) => `${w.id} · diubah ${w.modified_on?.slice(0, 10) ?? '-'}`);
  await bagian('bucket R2', `/accounts/${AKUN.acc}/r2/buckets`, (b) => `${b.name}`);
  await bagian('KV', `/accounts/${AKUN.acc}/storage/kv/namespaces`, (k) => `${k.title}`);
  await bagian('database D1', `/accounts/${AKUN.acc}/d1/database`, (d) => `${d.name} · tabel ${d.num_tables ?? '?'} · ${d.file_size ?? '?'} B`);
}
utama().catch((e) => { console.error(`Gagal: ${e?.message ?? e}`); process.exit(1); });
