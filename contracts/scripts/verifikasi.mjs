/**
 * Verifikasi kode kontrak di BaseScan (Etherscan API v2 — kunci gratis, secret GitHub ETHERSCAN_API_KEY) dan Sourcify
 * (tanpa kunci), supaya siapa pun bisa membaca aturan kontrak di penjelajah blok.
 *  - Bahan = contracts/out/_verify-input.json + _solc.json dari scripts/compile.mjs (pengaturan kompilasi yang sama
 *    dengan saat deploy). Bila bytecode hasil kompilasi tidak sama persis dengan transaksi deploy, tidak ada yang dikirim.
 *  - Argumen konstruktor diambil dari transaksi deploy itu sendiri (data tx dikurangi bytecode), jadi tidak bisa salah.
 *  - Kunci API tidak pernah dicetak.
 *
 * CLI: node scripts/verifikasi.mjs <alamat> <hash-tx-deploy> <NamaKontrak> [chainId=8453] [rpc]
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = new URL('../out/', import.meta.url);
const ETHERSCAN = 'https://api.etherscan.io/v2/api';
const SOURCIFY = 'https://sourcify.dev/server';
const tidur = (ms) => new Promise((s) => setTimeout(s, ms));

async function rpc(url, method, params) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  const j = await r.json();
  if (j.error) throw new Error(`${method}: ${j.error.message}`);
  return j.result;
}

/** argumen konstruktor (hex tanpa 0x) = data transaksi deploy dikurangi bytecode; null bila bytecode tidak sama persis */
export function argumenKonstruktor(dataTx, bytecode) {
  const d = String(dataTx).toLowerCase();
  const b = String(bytecode).toLowerCase();
  return d.startsWith(b) ? d.slice(b.length) : null;
}

async function sourcify({ chainId, address, input, versi, id, txDeploy, log }) {
  const ada = await fetch(`${SOURCIFY}/v2/contract/${chainId}/${address}`);
  if (ada.ok) {
    const j = await ada.json();
    if (j.match) { log(`- Sourcify: sudah terverifikasi (${j.match})`); return true; }
  }
  const r = await fetch(`${SOURCIFY}/v2/verify/${chainId}/${address}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ stdJsonInput: input, compilerVersion: versi, contractIdentifier: id, creationTransactionHash: txDeploy }),
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 409) { log('- Sourcify: sudah terverifikasi'); return true; }
  if (!j.verificationId) { log(`- Sourcify: ${r.status} ${String(j.message ?? JSON.stringify(j)).slice(0, 200)}`); return false; }
  for (let i = 0; i < 36; i += 1) {
    await tidur(5000);
    const k = await (await fetch(`${SOURCIFY}/v2/verify/${j.verificationId}`)).json().catch(() => ({}));
    if (!k.isJobCompleted) continue;
    const cocok = k.contract?.match ?? null;
    log(`- Sourcify: ${cocok ? `TERVERIFIKASI (${cocok})` : `gagal — ${String(k.error?.message ?? k.error?.customCode ?? 'tanpa pesan').slice(0, 200)}`}`);
    return !!cocok;
  }
  log('- Sourcify: belum selesai diproses — dicek lagi di putaran berikutnya');
  return false;
}

async function basescan({ chainId, address, input, versi, id, args, kunci, log }) {
  const url = (p) => `${ETHERSCAN}?${new URLSearchParams({ chainid: String(chainId), ...p, apikey: kunci })}`;
  const cek = await (await fetch(url({ module: 'contract', action: 'getsourcecode', address }))).json();
  if (Array.isArray(cek.result) && cek.result[0]?.SourceCode) { log('- BaseScan: sudah terverifikasi'); return true; }
  if (cek.status === '0' && typeof cek.result === 'string') log(`- BaseScan (cek): ${cek.result.slice(0, 200)}`);
  const body = new URLSearchParams({
    chainid: String(chainId), module: 'contract', action: 'verifysourcecode', apikey: kunci, contractaddress: address,
    sourceCode: JSON.stringify(input), codeformat: 'solidity-standard-json-input', contractname: id, compilerversion: versi,
    constructorArguements: args,
  });
  const j = await (await fetch(`${ETHERSCAN}?chainid=${chainId}`, { method: 'POST', body })).json();
  if (j.status !== '1') {
    log(`- BaseScan: ${String(j.result ?? j.message).slice(0, 200)}`);
    return /already verified/i.test(String(j.result));
  }
  for (let i = 0; i < 12; i += 1) {
    await tidur(5000);
    const k = await (await fetch(url({ module: 'contract', action: 'checkverifystatus', guid: j.result }))).json();
    if (/pending|queue/i.test(String(k.result))) continue;
    log(`- BaseScan: ${String(k.result).slice(0, 200)}`);
    return /pass|already verified/i.test(String(k.result));
  }
  log('- BaseScan: masih antre — dicek lagi di putaran berikutnya');
  return false;
}

/**
 * `out`: folder artefak (bawaan contracts/out/). `kodeInit`: untuk kontrak yang diterbitkan lewat pabrik CREATE2 — transaksinya
 * menuju pabrik, jadi argumen konstruktor diambil dari kode-init itu (yang alamatnya sudah diperiksa penerbit).
 */
export async function verifikasiKontrak({ address, txDeploy, nama, chainId = 8453, rpcUrl = 'https://mainnet.base.org', kunci = process.env.ETHERSCAN_API_KEY ?? '', log = console.log, out = OUT, kodeInit = null }) {
  const art = JSON.parse(readFileSync(new URL(`${nama}.json`, out), 'utf8'));
  const input = JSON.parse(readFileSync(new URL('_verify-input.json', out), 'utf8'));
  const solc = JSON.parse(readFileSync(new URL('_solc.json', out), 'utf8'));
  // hanya berkas sumber kontrak ini (dari metadatanya), bukan semua yang ikut dikompilasi
  if (Array.isArray(art.sumber)) input.sources = Object.fromEntries(art.sumber.map((p) => [p, input.sources[p]]));
  const id = `${art.source}:${art.contractName}`;
  const [tx, rc] = await Promise.all([rpc(rpcUrl, 'eth_getTransactionByHash', [txDeploy]), rpc(rpcUrl, 'eth_getTransactionReceipt', [txDeploy])]);
  if (!tx || !rc || rc.status !== '0x1') throw new Error('transaksi deploy tidak ditemukan atau gagal');
  if (kodeInit) {
    if (!String(tx.input).toLowerCase().endsWith(String(kodeInit).toLowerCase().slice(2))) throw new Error('transaksi deploy tidak memuat kode-init ini');
  } else if (String(rc.contractAddress).toLowerCase() !== String(address).toLowerCase()) throw new Error('transaksi deploy tidak cocok dengan alamat kontrak');
  const args = argumenKonstruktor(kodeInit ?? tx.input, art.bytecode);
  if (args === null) throw new Error('bytecode hasil kompilasi berbeda dengan yang dideploy (sumber/pengaturan berubah sejak deploy) — tidak dikirim');
  const hasil = { basescan: false, sourcify: false, at: new Date().toISOString() };
  const aman = (e) => String(e?.message ?? e).split(kunci || '\u0000').join('***').slice(0, 200);
  try { hasil.sourcify = await sourcify({ chainId, address, input, versi: solc.version.replace(/\.Emscripten.*$/, ''), id, txDeploy, log }); } catch (e) { log(`- Sourcify: ${aman(e)}`); }
  if (!kunci) log('- BaseScan: secret ETHERSCAN_API_KEY kosong — dilewati');
  else {
    try { hasil.basescan = await basescan({ chainId, address, input, versi: solc.etherscan, id, args, kunci, log }); } catch (e) { log(`- BaseScan: ${aman(e)}`); }
  }
  if (hasil.basescan) log(`- kode terbuka: https://basescan.org/address/${address}#code`);
  if (hasil.sourcify) log(`- kode terbuka: https://repo.sourcify.dev/${chainId}/${address}`);
  return hasil;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [address, txDeploy, nama, chainId, rpcUrl] = process.argv.slice(2);
  if (!address || !txDeploy || !nama) { console.error('pakai: node scripts/verifikasi.mjs <alamat> <hash-tx-deploy> <NamaKontrak> [chainId] [rpc]'); process.exit(2); }
  const h = await verifikasiKontrak({ address, txDeploy, nama, chainId: Number(chainId || 8453), rpcUrl: rpcUrl || undefined });
  console.log(JSON.stringify(h));
  if (!h.basescan && !h.sourcify) process.exitCode = 1;
}
