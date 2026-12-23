/**
 * Inventory before the th collection moves to axto.my.id (owner, 22 Dec 2026): how many works each website has in the
 * R2 bucket th-karya (paintings, thumbnails, stories, catalogue numbers) and how many NFTs of each website contract were
 * ever bought on Base. Reads only; prints counts and sizes, never a wallet address or a key.
 *   env: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_EMAIL, CLOUDFLARE_API_KEY
 */
import { appendFileSync } from 'node:fs';
import ALAMAT from '../../app/src/alamat.json' with { type: 'json' };
import DUNIA from '../../app/src/dunia.json' with { type: 'json' };

const ACC = process.env.CLOUDFLARE_ACCOUNT_ID;
const H = { 'X-Auth-Email': process.env.CLOUDFLARE_EMAIL, 'X-Auth-Key': process.env.CLOUDFLARE_API_KEY };
const CF = `https://api.cloudflare.com/client/v4/accounts/${ACC}/r2/buckets/th-karya`;
const RPC = (process.env.BASE_RPC || 'https://base-rpc.publicnode.com,https://base.drpc.org,https://mainnet.base.org,https://1rpc.io/base').split(',');
let giliran = 0;
const AWAL = 73737884;
const ringkas = [];
const tulis = (s) => { console.log(s); ringkas.push(s); };

async function daftar(prefix) {
  let cursor = '';
  const hasil = [];
  for (;;) {
    const u = `${CF}/objects?per_page=1000&prefix=${encodeURIComponent(prefix)}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
    const j = await (await fetch(u, { headers: H, signal: AbortSignal.timeout(60_000) })).json();
    if (!j.success) throw new Error(`list ${prefix}: ${(j.errors ?? []).map((e) => e.code + ' ' + e.message).join('; ')}`);
    hasil.push(...j.result.map((o) => ({ key: o.key, size: o.size })));
    if (!j.result_info?.is_truncated || !j.result_info?.cursor || j.result_info.cursor === cursor || !j.result.length) break;
    cursor = j.result_info.cursor;
    if (hasil.length % 10000 < 1000) console.log(`  ${prefix}: ${hasil.length} berkas…`);
  }
  return hasil;
}
async function rpc(method, params) {
  for (let i = 0; ; i++) {
    const r = await fetch(RPC[giliran++ % RPC.length], { signal: AbortSignal.timeout(20_000), method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    if (j && 'result' in j) return j.result;
    if (i >= 11) throw new Error(j?.error?.message || `rpc ${r?.status}`);
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)));
  }
}
const MB = (b) => (b / 1048576).toFixed(1);

tulis('## Inventaris th (sebelum pindah ke axto.my.id)');
tulis('');
tulis('| Situs | Karya di katalog | Lukisan 1024 | Lukisan kecil | Cerita | Ukuran (MB) | NFT terjual |');
tulis('|---|---|---|---|---|---|---|');
const sekarang = Number.parseInt(await rpc('eth_blockNumber', []), 16);
const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const NOL = '0x' + '0'.repeat(64);
let total = { kat: 0, besar: 0, kecil: 0, cerita: 0, ukuran: 0, jual: 0 };
for (const d of DUNIA) {
  console.log(`… ${d.domain}`);
  const obj = await daftar(`karya/${d.domain}/`);
  const besar = obj.filter((o) => /\/\d+\.webp$/.test(o.key)).length;
  const kecil = obj.filter((o) => /-k\.webp$/.test(o.key)).length;
  const cerita = obj.filter((o) => /\.json$/.test(o.key)).length;
  const ukuran = obj.reduce((a, o) => a + o.size, 0);
  let kat = 0;
  try {
    const r = await fetch(`${CF}/objects/katalog/${d.domain}.json`, { headers: H });
    if (r.ok) { const k = await r.json(); kat = Object.values(k.aula ?? {}).flat().length + (k.mahakarya ?? []).length; }
  } catch { /* none */ }
  let jual = 0;
  const kontrak = ALAMAT.situs?.[d.domain];
  if (kontrak) try {
    for (let a = AWAL; a <= sekarang; a += 9000) {
      const logs = await rpc('eth_getLogs', [{ address: kontrak, topics: [TRANSFER, NOL], fromBlock: '0x' + a.toString(16), toBlock: '0x' + Math.min(a + 8999, sekarang).toString(16) }]);
      jual += logs.length;
    }
  } catch (e) { jual = `? (${String(e.message).slice(0, 40)})`; }
  total = { kat: total.kat + kat, besar: total.besar + besar, kecil: total.kecil + kecil, cerita: total.cerita + cerita, ukuran: total.ukuran + ukuran, jual: typeof jual === 'number' ? total.jual + jual : total.jual };
  tulis(`| ${d.domain} (${d.brand}) | ${kat} | ${besar} | ${kecil} | ${cerita} | ${MB(ukuran)} | ${jual} |`);
}
tulis(`| **Jumlah** | **${total.kat}** | **${total.besar}** | **${total.kecil}** | **${total.cerita}** | **${MB(total.ukuran)}** | **${total.jual}** |`);
const lain = await daftar('');
const awalan = {};
for (const o of lain) { const p = o.key.split('/')[0]; awalan[p] = awalan[p] ?? { n: 0, b: 0 }; awalan[p].n++; awalan[p].b += o.size; }
tulis('');
tulis(`Isi ember per awalan: ${Object.entries(awalan).map(([p, v]) => `${p} ${v.n} berkas ${MB(v.b)} MB`).join(' · ')}`);
tulis(`Blok Base dibaca: ${AWAL}–${sekarang}`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, ringkas.join('\n') + '\n');
