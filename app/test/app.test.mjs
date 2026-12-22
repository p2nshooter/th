/** th Worker: places, prices, names, artwork, metadata, quote signing (compared with ethers' EIP-712) and pages. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ethers } from 'ethers';
import { DUNIA, KELAS, gambar, hargaUsdc, judul, letak, metadata, nomorAula, nomorMahakarya, sah, situsDari } from '../src/inti.mjs';
import { alamatKunci, hashKutipan, tandaTangani, weiDariUsdc } from '../src/kutipan.mjs';
import worker from '../src/index.mjs';

const KAS = '0x28EF28D982acA563a1939d02ed66e3226B8a548C';

test('nine worlds, 90 galleries, no gallery name repeated anywhere', () => {
  assert.equal(DUNIA.length, 9);
  const nama = DUNIA.flatMap((d) => d.galeri.map((g) => g.nama));
  assert.equal(nama.length, 90);
  assert.equal(new Set(nama).size, 90);
  assert.equal(new Set(DUNIA.map((d) => d.brand)).size, 9);
  assert.equal(new Set(DUNIA.map((d) => d.mahakarya)).size, 9);
  assert.equal(new Set(DUNIA.map((d) => JSON.stringify(d.palet))).size, 9);
});

test('numbers, places and price classes (B.0 §2, B.1 §5)', () => {
  assert.deepEqual(letak(0), { mahakarya: false, indeks: 0, galeri: 1, aula: 1, urut: 0, kelas: 0 });
  assert.deepEqual(letak(999_999_999), { mahakarya: false, indeks: 99, galeri: 10, aula: 10, urut: 9_999_999, kelas: 9 });
  assert.equal(letak(1_000_000_000), null);
  assert.deepEqual(letak(1_000_000_100), { mahakarya: true, ke: 100 });
  assert.equal(sah(1_000_000_101), false);
  assert.equal(hargaUsdc(nomorAula(5, 0)), 100_000_000n);
  assert.equal(hargaUsdc(nomorAula(5, 999_999)), 100_000_000n);
  assert.equal(hargaUsdc(nomorAula(5, 1_000_000)), 250_000_000n);
  assert.equal(hargaUsdc(nomorAula(5, 9_999_999)), 10_000_000n * 1_000_000n);
  assert.equal(KELAS.length, 10);
});

test('Masterpiece prices: $10 M to $100 M, linear, integer only (B.2 §22)', () => {
  assert.equal(hargaUsdc(nomorMahakarya(1)), 10_000_000_000_000n);
  assert.equal(hargaUsdc(nomorMahakarya(100)), 100_000_000_000_000n);
  let lalu = 0n;
  for (let i = 1; i <= 100; i++) { const h = hargaUsdc(nomorMahakarya(i)); assert.ok(h > lalu); lalu = h; }
});

test('titles and artwork are unique and stable', () => {
  const s = situsDari('1th.my.id');
  assert.equal(judul(s, nomorAula(0, 2)), 'Aula Orlunea 01 · No. 0000003');
  assert.equal(judul(s, nomorAula(13, 0)), 'Aula Veylora 04 · No. 0000001');
  assert.equal(judul(s, nomorMahakarya(7)), 'AURELITH IMPERIAL COLLECTION No. 007');
  assert.equal(gambar(s, 42), gambar(s, 42));
  assert.notEqual(gambar(s, 42), gambar(s, 43));
  assert.notEqual(gambar(s, 42), gambar(situsDari('2th.my.id'), 42));
  const m = metadata(s, 42);
  assert.equal(m.image, 'https://1th.my.id/gambar/42.svg');
  assert.ok(m.attributes.some((a) => a.trait_type === 'First price (USD)' && a.value === 100));
});

test('quote hash equals EIP-712 from ethers, signature recovers to the key', () => {
  const w = ethers.Wallet.createRandom();
  const k = { pembeli: ethers.Wallet.createRandom().address, galeri: ethers.Wallet.createRandom().address, nomor: 37_0000042, harga: 100_000_000n, eth: false, g: 5000, v: 0, gift: false, batas: 1_900_000_000, nonce: 123456789012345678901234567890n };
  const domain = { name: 'AXTO Kas NFT', version: '3', chainId: 8453, verifyingContract: KAS };
  const types = { Kutipan: [['pembeli', 'address'], ['galeri', 'address'], ['nomor', 'uint256'], ['harga', 'uint256'], ['eth', 'bool'], ['g', 'uint16'], ['v', 'uint16'], ['gift', 'bool'], ['batas', 'uint64'], ['nonce', 'uint256']].map(([name, type]) => ({ name, type })) };
  const harap = ethers.TypedDataEncoder.hash(domain, types, k);
  assert.equal(`0x${Buffer.from(hashKutipan(KAS, k)).toString('hex')}`, harap);
  const sig = tandaTangani(w.privateKey, KAS, k);
  assert.equal(ethers.verifyTypedData(domain, types, k, sig), w.address);
  assert.equal(ethers.getAddress(alamatKunci(w.privateKey)), w.address);
});

test('ETH amount from USD, rounded up', () => {
  assert.equal(weiDariUsdc(3_000_000_000n, 300_000_000_000n), 10n ** 18n); // $3,000 at $3,000.00 = 1 ETH
  assert.equal(weiDariUsdc(100_000_000n, 333_333_333_333n) * 333_333_333_333n >= 100_000_000n * 10n ** 20n, true);
});

test('purchase call data matches the ABI encoder', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../public/th.js', import.meta.url), 'utf8');
  const fn = new Function(`${src.match(/const pad = [^\n]+/)[0]}\n${src.match(/const uint = [^\n]+/)[0]}\n${src.match(/const addr = [^\n]+/)[0]}\n${src.match(/function dataBeli[\s\S]+?\n  }\n/)[0]}\nreturn dataBeli;`)();
  const iface = new ethers.Interface(['function beli((address pembeli,address galeri,uint256 nomor,uint256 harga,bool eth,uint16 g,uint16 v,bool gift,uint64 batas,uint256 nonce) k, bytes tandaTangan) payable']);
  const k = { pembeli: ethers.Wallet.createRandom().address, galeri: ethers.Wallet.createRandom().address, nomor: '370000042', harga: '100000000', eth: true, g: 5000, v: 0, gift: false, batas: 1900000000, nonce: '99' };
  const sig = `0x${'ab'.repeat(65)}`;
  assert.equal(fn(k, sig), iface.encodeFunctionData('beli', [k, sig]));
});

test('pages render for every world, Indonesian and English', async () => {
  for (const d of DUNIA) {
    for (const p of ['/', '/en/', '/galeri/3', '/aula/42', '/mahakarya', `/nft/${nomorAula(42, 7)}/lihat`, '/en/mahakarya']) {
      const r = await worker.fetch(new Request(`https://${d.domain}${p}`), {});
      assert.equal(r.status, 200, `${d.domain}${p}`);
      const h = await r.text();
      assert.ok(h.includes(d.brand), `${d.domain}${p} brand`);
      assert.ok(!/\bAI\b|kecerdasan buatan|artificial intelligence/i.test(h), `${d.domain}${p} mentions AI`);
    }
    const m = await (await worker.fetch(new Request(`https://${d.domain}/nft/5`), {})).json();
    assert.equal(m.image, `https://${d.domain}/gambar/5.svg`);
    assert.equal((await worker.fetch(new Request(`https://${d.domain}/gambar/5.svg`), {})).headers.get('content-type'), 'image/svg+xml');
  }
  assert.equal((await worker.fetch(new Request('https://1th.my.id/nft/1000000000'), {})).status, 404);
  assert.equal((await worker.fetch(new Request('https://example.com/'), {})).status, 404);
});

test('no quote before the contract is live', async () => {
  const r = await worker.fetch(new Request('https://1th.my.id/api/kutipan', { method: 'POST', body: '{}' }), {});
  assert.equal(r.status, 409);
});

test('deploy page: selectors match the contract functions, plan holds nine websites and the axto galleries', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('../public/terbit/terbit.js', import.meta.url), 'utf8');
  const sel = JSON.parse(src.match(/const sel = (\{[^}]*\})/)[1].replace(/'/g, '"').replace(/(\w+):/g, '"$1":'));
  const sig = { OWNER: 'OWNER()', MUSEUM: 'MUSEUM()', BUYBACK: 'BUYBACK()', galeri: 'galeri(address)', isApprovedForAll: 'isApprovedForAll(address,address)', allowance: 'allowance(address,address)', daftarGaleri: 'daftarGaleri(address)', setApprovalForAll: 'setApprovalForAll(address,bool)', approve: 'approve(address,uint256)' };
  for (const [k, s] of Object.entries(sig)) assert.equal(sel[k], ethers.id(s).slice(0, 10), k);
  const r = JSON.parse(fs.readFileSync(new URL('../public/terbit/rencana.json', import.meta.url), 'utf8'));
  assert.equal(r.th.length, 9);
  assert.equal(r.axto.length, 8);
  assert.equal(r.penerbit, ethers.getCreate2Address(r.proxy, r.salt, ethers.keccak256(ethers.dataSlice(r.data, 32))));
  r.th.forEach((s, i) => assert.equal(s.alamat, ethers.getCreateAddress({ from: r.penerbit, nonce: i + 1 })));
  assert.doesNotMatch(src, /privateKey|mnemonic|seed/i);
});
