/**
 * Read-only snapshot of public Base mainnet state that the treasury tests replay locally:
 * contract code, the first storage slots, public view values and gas estimates for the activation steps.
 * Sends no transaction and needs no key. Output: one line "SNAPSHOT <base64 gzip json>".
 *   node scripts/baca-rantai.mjs [rpc]
 */
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { ethers } from 'ethers';

const RPC = process.argv[2] || process.env.BASE_RPC || 'https://mainnet.base.org';
const p = new ethers.JsonRpcProvider(RPC, 8453, { staticNetwork: true, batchMaxCount: 1 });
const rencana = JSON.parse(readFileSync(new URL('../../app/public/terbit/rencana.json', import.meta.url), 'utf8'));
const extra = JSON.parse(readFileSync(new URL('./baca-rantai.json', import.meta.url), 'utf8'));
const KAS = rencana.kas;
const kasAbi = ['function OWNER() view returns (address)', 'function BUYBACK() view returns (address)', 'function MUSEUM() view returns (address)',
  'function G_MAKS() view returns (uint256)', 'function penandaTangan() view returns (address)', 'function jedaBeli() view returns (bool)',
  'function jedaBuyback() view returns (bool)', 'function galeri(address) view returns (bool)', 'function USDC() view returns (address)', 'function WETH() view returns (address)',
  'function daftarGaleri(address)'];
const kas = new ethers.Contract(KAS, kasAbi, p);
const nftAbi = ['function KAS() view returns (address)', 'function isApprovedForAll(address,address) view returns (bool)', 'function setApprovalForAll(address,bool)', 'function name() view returns (string)'];
const ercAbi = ['function allowance(address,address) view returns (uint256)', 'function approve(address,uint256)'];
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const coba = async (f, n = 5) => { for (let i = 0; ; i++) { try { return await f(); } catch (e) { if (i >= n) return { galat: String(e.shortMessage || e.message).slice(0, 200) }; await tidur(800 * (i + 1)); } } };

const out = { blok: await p.getBlockNumber(), waktu: new Date().toISOString(), kode: {}, slot: {}, kas: {}, galeri: {}, perkiraan: {}, kodeAda: {} };
const tarikKode = [KAS, rencana.weth, rencana.proxy, ...extra.galeri.map((g) => g.alamat)];
for (const a of tarikKode) {
  out.kode[a] = await coba(() => p.getCode(a));
  out.slot[a] = [];
  for (let i = 0; i < 16; i++) out.slot[a].push(await coba(() => p.getStorage(a, i)));
}
for (const f of ['OWNER', 'BUYBACK', 'MUSEUM', 'G_MAKS', 'penandaTangan', 'jedaBeli', 'jedaBuyback', 'USDC', 'WETH']) out.kas[f] = String(await coba(() => kas[f]()));
const { OWNER, BUYBACK, MUSEUM } = out.kas;
out.saldo = {};
for (const [n, a] of Object.entries({ OWNER, BUYBACK, MUSEUM })) out.saldo[n] = String(await coba(() => p.getBalance(a)));
for (const g of [...extra.galeri.map((x) => x.alamat), ...rencana.th.map((x) => x.alamat)]) {
  const c = new ethers.Contract(g, nftAbi, p);
  const kode = await coba(() => p.getCode(g));
  const ada = typeof kode === 'string' && kode.length > 2;
  out.galeri[g] = { ada, kas: ada ? String(await coba(() => c.KAS())) : null, terdaftar: Boolean(await coba(() => kas.galeri(g))), disetujui: ada ? Boolean(await coba(() => c.isApprovedForAll(MUSEUM, KAS))) : false };
  if (ada) {
    out.perkiraan[`daftarGaleri ${g}`] = String(await coba(() => p.estimateGas({ from: OWNER, to: KAS, data: kas.interface.encodeFunctionData('daftarGaleri', [g]) })));
    out.perkiraan[`setApprovalForAll ${g}`] = String(await coba(() => p.estimateGas({ from: MUSEUM, to: g, data: c.interface.encodeFunctionData('setApprovalForAll', [KAS, true]) })));
  }
}
for (const [n, t] of Object.entries({ usdc: rencana.usdc, weth: rencana.weth })) {
  const c = new ethers.Contract(t, ercAbi, p);
  out.kas[`izin_${n}`] = String(await coba(() => c.allowance(BUYBACK, KAS)));
  out.perkiraan[`approve ${n}`] = String(await coba(() => p.estimateGas({ from: BUYBACK, to: t, data: c.interface.encodeFunctionData('approve', [KAS, ethers.MaxUint256]) })));
}
for (const a of extra.lain) out.kodeAda[a] = await coba(async () => ((await p.getCode(a)).length - 2) / 2);
const fee = await coba(() => p.getFeeData());
out.gasPrice = String(fee.gasPrice ?? '');
out.sourcify = await coba(async () => (await fetch(`https://sourcify.dev/server/check-by-addresses?addresses=${KAS}&chainIds=8453`)).json());
console.log('SNAPSHOT ' + gzipSync(JSON.stringify(out)).toString('base64'));
console.log(`blok ${out.blok}: ${Object.keys(out.kode).length} kode, ${Object.keys(out.galeri).length} galeri, ${Object.keys(out.kodeAda).length} alamat lain`);
