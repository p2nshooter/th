/**
 * Small ABI encoder for the Seaport purchase calldata prepared by /api/beli/os. Types are parsed from the function
 * signature the marketplace returns (`transaction.function`); struct values may be ordered arrays or named objects
 * (Seaport field names below). Tested byte for byte against ethers AbiCoder (test/abi.test.mjs).
 */
import { keccak256 } from './keccak.mjs';

const hex = (u8) => Array.from(u8, (b) => b.toString(16).padStart(2, '0')).join('');
const kata = (big) => { let h = BigInt.asUintN(256, big).toString(16); return h.padStart(64, '0'); };

/** Urai satu tipe: "uint256", "address[]", "(uint256,address)[]", "(…)" → pohon tipe. */
export function uraiTipe(t) {
  t = t.trim();
  if (t.endsWith('[]')) return { jenis: 'array', isi: uraiTipe(t.slice(0, -2)) };
  const m = /^(.*)\[(\d+)\]$/.exec(t);
  if (m && !t.startsWith('(')) return { jenis: 'larik', isi: uraiTipe(m[1]), n: Number(m[2]) };
  if (t.startsWith('(')) {
    // tuple sampai kurung penutup pasangannya; sisa (mis. "[]") sudah ditangani di atas
    return { jenis: 'tuple', anak: pecah(t.slice(1, -1)).map(uraiTipe) };
  }
  return { jenis: t };
}
/** Pisah daftar tipe di tingkat atas (koma di luar kurung). */
export function pecah(s) {
  const out = [];
  let d = 0;
  let awal = 0;
  for (let i = 0; i < s.length; i += 1) {
    if (s[i] === '(') d += 1;
    else if (s[i] === ')') d -= 1;
    else if (s[i] === ',' && d === 0) { out.push(s.slice(awal, i)); awal = i + 1; }
  }
  if (s.slice(awal).trim()) out.push(s.slice(awal));
  return out;
}
/** Ukuran bagian kepala (byte): tipe dinamis = 32 (offset); tuple/larik statis = jumlah anaknya. */
const ukuranKepala = (t) => (dinamis(t) ? 32 : t.jenis === 'tuple' ? t.anak.reduce((n, a) => n + ukuranKepala(a), 0) : t.jenis === 'larik' ? t.n * ukuranKepala(t.isi) : 32);
const dinamis = (t) => t.jenis === 'bytes' || t.jenis === 'string' || t.jenis === 'array' || (t.jenis === 'tuple' && t.anak.some(dinamis)) || (t.jenis === 'larik' && dinamis(t.isi));

/** Nama medan struct Seaport 1.x menurut bentuk tuple (untuk nilai berupa objek dari API OpenSea). */
export const MEDAN = {
  // BasicOrderParameters
  '(address,uint256,uint256,address,address,address,uint256,uint256,uint8,uint256,uint256,bytes32,uint256,bytes32,bytes32,uint256,(uint256,address)[],bytes)':
    ['considerationToken', 'considerationIdentifier', 'considerationAmount', 'offerer', 'zone', 'offerToken', 'offerIdentifier', 'offerAmount', 'basicOrderType', 'startTime', 'endTime', 'zoneHash', 'salt', 'offererConduitKey', 'fulfillerConduitKey', 'totalOriginalAdditionalRecipients', 'additionalRecipients', 'signature'],
  '(uint256,address)': ['amount', 'recipient'],
  // OrderParameters
  '(address,address,(uint8,address,uint256,uint256,uint256)[],(uint8,address,uint256,uint256,uint256,address)[],uint8,uint256,uint256,bytes32,uint256,bytes32,uint256)':
    ['offerer', 'zone', 'offer', 'consideration', 'orderType', 'startTime', 'endTime', 'zoneHash', 'salt', 'conduitKey', 'totalOriginalConsiderationItems'],
  '(uint8,address,uint256,uint256,uint256)': ['itemType', 'token', 'identifierOrCriteria', 'startAmount', 'endAmount'],
  '(uint8,address,uint256,uint256,uint256,address)': ['itemType', 'token', 'identifierOrCriteria', 'startAmount', 'endAmount', 'recipient'],
  // CriteriaResolver
  '(uint256,uint8,uint256,uint256,bytes32[])': ['orderIndex', 'side', 'index', 'identifier', 'criteriaProof'],
};
const tulisTipe = (t) => (t.jenis === 'tuple' ? `(${t.anak.map(tulisTipe).join(',')})` : t.jenis === 'array' ? `${tulisTipe(t.isi)}[]` : t.jenis === 'larik' ? `${tulisTipe(t.isi)}[${t.n}]` : t.jenis);
function nilaiTuple(t, v) {
  if (Array.isArray(v)) return v;
  const nama = MEDAN[tulisTipe(t)];
  if (nama) return nama.map((n) => { if (!(n in v)) throw new Error(`medan ${n} tidak ada`); return v[n]; });
  // tuple lain (AdvancedOrder, Order): urutan medan objek dari API
  const kunci = Object.keys(v);
  if (kunci.length !== t.anak.length) throw new Error(`jumlah medan tuple tidak cocok (${kunci.length}/${t.anak.length})`);
  return kunci.map((k) => v[k]);
}

function encodeSatu(t, v) {
  switch (t.jenis) {
    case 'address': {
      const a = String(v).toLowerCase();
      if (!/^0x[0-9a-f]{40}$/.test(a)) throw new Error(`alamat tidak sah: ${v}`);
      return a.slice(2).padStart(64, '0');
    }
    case 'bool': return kata(v ? 1n : 0n);
    case 'bytes32': {
      const b = String(v).toLowerCase().replace(/^0x/, '');
      if (!/^[0-9a-f]{0,64}$/.test(b)) throw new Error('bytes32 tidak sah');
      return b.padEnd(64, '0');
    }
    case 'bytes': {
      const b = String(v).toLowerCase().replace(/^0x/, '');
      if (b.length % 2 || /[^0-9a-f]/.test(b)) throw new Error('bytes tidak sah');
      return kata(BigInt(b.length / 2)) + b.padEnd(Math.ceil(b.length / 64) * 64, '0');
    }
    case 'string': return encodeSatu({ jenis: 'bytes' }, `0x${hex(new TextEncoder().encode(String(v)))}`);
    case 'array': return kata(BigInt(v.length)) + encodeDaftar(v.map(() => t.isi), v);
    case 'larik': return encodeDaftar(Array.from({ length: t.n }, () => t.isi), v);
    case 'tuple': return encodeDaftar(t.anak, nilaiTuple(t, v));
    default:
      if (/^u?int\d*$/.test(t.jenis)) {
        const n = BigInt(v);
        if (t.jenis.startsWith('uint') && n < 0n) throw new Error('uint negatif');
        return kata(n);
      }
      throw new Error(`tipe belum didukung: ${t.jenis}`);
  }
}
function encodeDaftar(tipe, nilai) {
  if (tipe.length !== nilai.length) throw new Error('jumlah nilai tidak cocok');
  const kepala = [];
  const ekor = [];
  let off = tipe.reduce((n, t) => n + ukuranKepala(t), 0);
  tipe.forEach((t, i) => {
    if (dinamis(t)) {
      const e = encodeSatu(t, nilai[i]);
      kepala.push(kata(BigInt(off)));
      ekor.push(e);
      off += e.length / 2;
    } else kepala.push(encodeSatu(t, nilai[i]));
  });
  return kepala.join('') + ekor.join('');
}

/** Pemilih fungsi 4 byte dari tanda tangan „nama(tipe,…)“. */
export const pemilih = (sig) => hex(keccak256(new TextEncoder().encode(sig))).slice(0, 8);

/** Calldata lengkap: pemilih + argumen. `argumen` = array berurutan atau objek bernama (urutan kunci = urutan argumen). */
export function calldata(sig, argumen) {
  const m = /^([A-Za-z_$][\w$]*)\((.*)\)$/.exec(sig.trim());
  if (!m) throw new Error('tanda tangan fungsi tidak sah');
  const tipe = pecah(m[2]).map(uraiTipe);
  const nilai = Array.isArray(argumen) ? argumen : Object.values(argumen ?? {});
  return `0x${pemilih(`${m[1]}(${tipe.map(tulisTipe).join(',')})`)}${encodeDaftar(tipe, nilai)}`;
}
