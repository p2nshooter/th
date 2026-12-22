/**
 * Deploys the nine th website contracts (ThSitus721), one per website, registered to the treasury Kas v3
 * (owner's choice, 22 Dec 2026). Run by hand from the workflow "kontrak th: terbit".
 *
 * MODE=simulasi (default): compiles, checks the treasury on chain, estimates gas and fee for every contract not yet
 *   deployed, and checks the gas wallet's balance when its secret is present. Sends nothing.
 * MODE=terbit: deploys in order with the gas wallet, waits for each confirmation, reads every contract back, records
 *   address, block, transaction hash and gas used in contracts/out/terbit-th.json, then verifies the source on BaseScan.
 *   A website already listed in contracts/terbit/th.json is never deployed again.
 * The treasury address is read from contracts/terbit/nft.json; the royalty receiver is read from the treasury itself.
 * Logs show contract addresses, gas and ETH amounts only: no wallet address, balance or transaction hash is printed.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { ethers } from 'ethers';
import { verifikasiKontrak } from './verifikasi.mjs';

const RPC = process.env.RPC_URL || 'https://mainnet.base.org';
const MODE = process.env.MODE || 'simulasi';
if (!['simulasi', 'terbit'].includes(MODE)) throw new Error('MODE harus simulasi atau terbit');

const baca = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const art = baca('../out/ThSitus721.json');
const { situs } = baca('../situs.json');
const kasAlamat = ethers.getAddress(baca('../terbit/nft.json').kas);
const catatanUrl = new URL('../terbit/th.json', import.meta.url);
const catatan = existsSync(catatanUrl) ? JSON.parse(readFileSync(catatanUrl, 'utf8')) : { kas: kasAlamat, situs: {} };
if (catatan.kas && ethers.getAddress(catatan.kas) !== kasAlamat) throw new Error('catatan th memakai kas lain');

const provider = new ethers.JsonRpcProvider(RPC, 8453, { staticNetwork: true });
const kas = new ethers.Contract(kasAlamat, ['function OWNER() view returns (address)', 'function MUSEUM() view returns (address)'], provider);
if ((await provider.getCode(kasAlamat)) === '0x') throw new Error('kas tidak ada di rantai');
const OWNER = await kas.OWNER();
const fee = await provider.getFeeData();
const hargaGas = (fee.maxFeePerGas ?? fee.gasPrice) || 0n;
const oracle = new ethers.Contract('0x420000000000000000000000000000000000000F', ['function getL1Fee(bytes) view returns (uint256)'], provider);
const factory = new ethers.ContractFactory(art.abi, art.bytecode);
const eth = (wei) => `${Number(ethers.formatEther(wei)).toFixed(8)} ETH`;

const args = (s) => [s.nama, s.simbol, s.domain, `https://${s.domain}/nft/`, `https://${s.domain}/kontrak.json`, kasAlamat, OWNER];

const rencana = [];
for (const s of situs) {
  const ada = catatan.situs[s.domain];
  if (ada) {
    if ((await provider.getCode(ada.alamat)) === '0x') throw new Error(`${s.domain}: tercatat tetapi kodenya tidak ada di rantai`);
    console.log(`${s.domain.padEnd(10)} sudah terbit: ${ada.alamat}`);
    continue;
  }
  const tx = await factory.getDeployTransaction(...args(s));
  const gas = await provider.estimateGas({ data: tx.data });
  const ser = ethers.Transaction.from({ chainId: 8453, type: 2, data: tx.data, nonce: 0, gasLimit: gas, maxFeePerGas: hargaGas, maxPriorityFeePerGas: fee.maxPriorityFeePerGas ?? 0n }).unsignedSerialized;
  const l1 = await oracle.getL1Fee(ser).catch(() => 0n);
  rencana.push({ s, data: tx.data, gas, wei: gas * hargaGas + l1 });
  console.log(`${s.domain.padEnd(10)} ${s.nama.padEnd(10)} ${gas} gas, sekitar ${eth(gas * hargaGas + l1)}`);
}
const totalGas = rencana.reduce((a, r) => a + r.gas, 0n);
const totalWei = rencana.reduce((a, r) => a + r.wei, 0n);
console.log(`\nKas v3: ${kasAlamat} | harga gas ${ethers.formatUnits(hargaGas, 'gwei')} gwei (batas atas)`);
console.log(`Perlu terbit: ${rencana.length} kontrak, ${totalGas} gas, sekitar ${eth(totalWei)} (cadangan 30 % disarankan)`);

const kunci = process.env.ETH_KUNCI;
let dompet = null;
if (kunci) {
  dompet = new ethers.Wallet(kunci, provider);
  const saldo = await provider.getBalance(dompet.address);
  console.log(`Saldo dompet gas: ${saldo >= (totalWei * 13n) / 10n ? 'cukup' : 'belum cukup'}`);
} else {
  console.log('Secret dompet gas (GAS_WALLET_PRIVATE_KEY) belum ada di repository th.');
}
mkdirSync(new URL('../out/', import.meta.url), { recursive: true });
const ringkas = { waktu: new Date().toISOString(), mode: MODE, kas: kasAlamat, perlu: rencana.map((r) => r.s.domain), gas: Number(totalGas), eth: ethers.formatEther(totalWei) };
if (MODE !== 'terbit') {
  writeFileSync(new URL('../out/terbit-th.json', import.meta.url), JSON.stringify(ringkas, null, 2));
  console.log('\nSimulasi selesai. Tidak ada transaksi yang dikirim.');
  process.exit(0);
}

if (!dompet) throw new Error('mode terbit butuh secret GAS_WALLET_PRIVATE_KEY di repository th');
if ((await provider.getBalance(dompet.address)) < totalWei) throw new Error('saldo dompet gas belum cukup: tidak ada yang dikirim');
const hasil = { kas: kasAlamat, situs: { ...catatan.situs } };
const txHash = {};
let nonce = await provider.getTransactionCount(dompet.address, 'pending');
try {
  for (const r of rencana) {
    const tx = await dompet.sendTransaction({ data: r.data, nonce: nonce++, gasLimit: (r.gas * 12n) / 10n });
    const rc = await tx.wait(1, 300_000);
    if (rc?.status !== 1 || !rc.contractAddress) throw new Error(`${r.s.domain}: transaksi terbit gagal`);
    hasil.situs[r.s.domain] = { nama: r.s.nama, alamat: rc.contractAddress, blok: rc.blockNumber, gas: Number(rc.gasUsed) };
    txHash[r.s.domain] = rc.hash;
    console.log(`${r.s.domain.padEnd(10)} terbit: ${rc.contractAddress} (blok ${rc.blockNumber}, ${rc.gasUsed} gas)`);
  }
} finally {
  // whatever happened, every deployed address is written down so the next run never deploys it twice
  writeFileSync(new URL('../out/terbit-th.json', import.meta.url), JSON.stringify({ ...ringkas, hasil }, null, 2));
  writeFileSync(new URL('../out/tx-th.json', import.meta.url), JSON.stringify(txHash));
}

// read every new contract back before calling it done
await new Promise((t) => setTimeout(t, 4000));
for (const r of rencana) {
  const c = new ethers.Contract(hasil.situs[r.s.domain].alamat, art.abi, provider);
  const ok = (await c.KAS()) === kasAlamat && (await c.situs()) === r.s.domain && (await c.name()) === r.s.nama && (await c.symbol()) === r.s.simbol;
  const [penerima] = await c.royaltyInfo(1n, 10_000n);
  if (!ok || penerima !== OWNER) throw new Error(`${r.s.domain}: isi kontrak tidak sesuai`);
}
console.log('\nSemua kontrak dibaca ulang dan sesuai.');

// open the source on BaseScan and Sourcify (the bytecode must match the deployment exactly, or nothing is sent)
for (const r of rencana) {
  console.log(`${r.s.domain}: verifikasi kode`);
  await verifikasiKontrak({ address: hasil.situs[r.s.domain].alamat, txDeploy: txHash[r.s.domain], nama: 'ThSitus721', rpcUrl: RPC });
}
