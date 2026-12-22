/**
 * Signed price quotes for the treasury Kas v3 (EIP-712 "AXTO Kas NFT" v3), and the ETH/USD price they are built from.
 * The signing key is a Worker secret (KUTIPAN_KUNCI) and is never logged or returned. A leaked key could only make cheap
 * quotes for its holder: every buyback reserve is funded by money paid in the same transaction (Kas v3 design).
 */
import { secp256k1 } from '@noble/curves/secp256k1';
import { keccak_256 } from '@noble/hashes/sha3';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils';

export const CHAIN_ID = 8453;
export const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
/** Chainlink ETH/USD price feed on Base (8 decimals); checked at run time by description() and freshness */
export const FEED_ETH_USD = '0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70';
export const G_BAWAAN = 5_000; // 50 % of the first price (B.1 §9)
export const MASA_KUTIPAN = 600; // seconds a quote stays valid
const MAKS_UMUR_HARGA = 3_600; // seconds: an ETH price older than this is refused

const kec = (b) => keccak_256(b);
const pad = (hex) => hex.replace(/^0x/, '').padStart(64, '0');
const uint = (v) => pad(BigInt(v).toString(16));
const addr = (a) => {
  if (!/^0x[0-9a-fA-F]{40}$/.test(a)) throw new Error('alamat tidak sah');
  return pad(a.toLowerCase());
};

const TYPE_DOMAIN = bytesToHex(kec(utf8ToBytes('EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)')));
const TYPE_KUTIPAN = bytesToHex(kec(utf8ToBytes('Kutipan(address pembeli,address galeri,uint256 nomor,uint256 harga,bool eth,uint16 g,uint16 v,bool gift,uint64 batas,uint256 nonce)')));

export function domainSeparator(kas) {
  return bytesToHex(kec(hexToBytes(TYPE_DOMAIN + bytesToHex(kec(utf8ToBytes('AXTO Kas NFT'))) + bytesToHex(kec(utf8ToBytes('3'))) + uint(CHAIN_ID) + addr(kas))));
}

export function hashKutipan(kas, k) {
  const struk = kec(hexToBytes(TYPE_KUTIPAN + addr(k.pembeli) + addr(k.galeri) + uint(k.nomor) + uint(k.harga) + uint(k.eth ? 1 : 0) + uint(k.g) + uint(k.v) + uint(k.gift ? 1 : 0) + uint(k.batas) + uint(k.nonce)));
  return kec(hexToBytes(`1901${domainSeparator(kas)}${bytesToHex(struk)}`));
}

/** 65-byte signature r‖s‖v (v = 27/28), as OpenZeppelin ECDSA.recover expects */
export function tandaTangani(kunciHex, kas, k) {
  const sig = secp256k1.sign(hashKutipan(kas, k), hexToBytes(kunciHex.replace(/^0x/, '')), { lowS: true });
  return `0x${sig.r.toString(16).padStart(64, '0')}${sig.s.toString(16).padStart(64, '0')}${(27 + sig.recovery).toString(16)}`;
}

/** address of a private key (to check the secret against Kas.penandaTangan()) */
export function alamatKunci(kunciHex) {
  const pub = secp256k1.getPublicKey(hexToBytes(kunciHex.replace(/^0x/, '')), false).slice(1);
  return `0x${bytesToHex(kec(pub)).slice(-40)}`;
}

/** wei to pay for a USD amount in USDC units, rounded up, at an ETH/USD price with 8 decimals */
export function weiDariUsdc(usdc, harga8) {
  const p = BigInt(harga8);
  if (p <= 0n) throw new Error('harga ETH tidak sah');
  const pembilang = BigInt(usdc) * 10n ** 12n * 10n ** 8n; // USDC 6 → 18 decimals, × 1e8 / price
  return (pembilang + p - 1n) / p;
}

// ---------------------------------------------------------------- reading Base

export async function rpc(url, panggilan) {
  const badan = panggilan.map((c, i) => ({ jsonrpc: '2.0', id: i, method: c.method, params: c.params }));
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(badan) });
  if (!r.ok) throw new Error(`rpc ${r.status}`);
  const j = await r.json();
  const per = new Map((Array.isArray(j) ? j : [j]).map((x) => [x.id, x]));
  return panggilan.map((_, i) => {
    const x = per.get(i);
    if (!x || x.error) throw new Error(x?.error?.message ?? 'rpc tanpa jawaban');
    return x.result;
  });
}
const call = (to, data) => ({ method: 'eth_call', params: [{ to, data }, 'latest'] });

/** ETH/USD from the Chainlink feed: refused when stale, non-positive or when the feed is not ETH / USD */
export async function hargaEth(url) {
  const [desc, data] = await rpc(url, [call(FEED_ETH_USD, '0x7284e416'), call(FEED_ETH_USD, '0xfeaf968c')]);
  const teks = new TextDecoder().decode(hexToBytes(desc.slice(2 + 128, 2 + 128 + 2 * Number(BigInt(`0x${desc.slice(66, 130)}`))))).trim();
  if (teks !== 'ETH / USD') throw new Error('sumber harga bukan ETH / USD');
  const answer = BigInt.asIntN(256, BigInt(`0x${data.slice(2 + 64, 2 + 128)}`));
  const updated = Number(BigInt(`0x${data.slice(2 + 192, 2 + 256)}`));
  if (answer <= 0n) throw new Error('harga ETH tidak sah');
  if (Date.now() / 1000 - updated > MAKS_UMUR_HARGA) throw new Error('harga ETH terlalu lama');
  return { harga8: answer, waktu: updated };
}

/** whether numbers already exist in a website contract (one batched call): ada(uint256) */
export async function sudahAda(url, kontrak, nomor) {
  const hasil = await rpc(url, nomor.map((n) => call(kontrak, `0xcf23e1d4${uint(n)}`)));
  return hasil.map((h) => BigInt(h) !== 0n);
}
