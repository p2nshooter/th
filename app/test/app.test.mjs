/** th Worker: places, the $10 price, names, artwork, metadata, purchase call data and pages. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ethers } from 'ethers';
import { DUNIA, KELAS, gambar, hargaUsdc, judul, letak, metadata, nomorAula, nomorMahakarya, sah, situsDari } from '../src/inti.mjs';
import { asli as worker } from '../src/index.mjs';


test('nine worlds, 90 galleries, no gallery name repeated anywhere', () => {
  assert.equal(DUNIA.length, 9);
  const nama = DUNIA.flatMap((d) => d.galeri.map((g) => g.nama));
  assert.equal(nama.length, 90);
  assert.equal(new Set(nama).size, 90);
  assert.equal(new Set(DUNIA.map((d) => d.brand)).size, 9);
  assert.equal(new Set(DUNIA.map((d) => d.mahakarya)).size, 9);
  assert.equal(new Set(DUNIA.map((d) => JSON.stringify(d.palet))).size, 9);
});

test('numbers, places, ten classes and one price of $10 (owner, 22 Dec 2026)', () => {
  assert.deepEqual(letak(0), { mahakarya: false, indeks: 0, galeri: 1, aula: 1, urut: 0, kelas: 0 });
  assert.deepEqual(letak(999_999_999), { mahakarya: false, indeks: 99, galeri: 10, aula: 10, urut: 9_999_999, kelas: 9 });
  assert.equal(letak(1_000_000_000), null);
  assert.deepEqual(letak(1_000_000_100), { mahakarya: true, ke: 100 });
  assert.equal(sah(1_000_000_101), false);
  for (const n of [nomorAula(5, 0), nomorAula(5, 1_000_000), nomorAula(99, 9_999_999), nomorMahakarya(1), nomorMahakarya(100)]) assert.equal(hargaUsdc(n), 10_000_000n);
  assert.equal(hargaUsdc(1_000_000_000), null);
  assert.equal(KELAS.length, 10);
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
  assert.ok(m.attributes.some((a) => a.trait_type === 'Price (USD)' && a.value === 10));
});

test('purchase call data matches the contract ABI (beli / beliEth with one number)', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../public/th.js', import.meta.url), 'utf8');
  const ambil = (re) => src.match(re)[0];
  const fn = new Function(`${ambil(/const pad = [^\n]+/)}\n${ambil(/const uint = [^\n]+/)}\n${ambil(/const SEL = [^\n]+/)}\n${ambil(/const dataBeli = [^\n]+/)}\nreturn [SEL, dataBeli];`);
  const [SEL, dataBeli] = fn();
  const iface = new ethers.Interface(['function beli(uint256[] nomor)', 'function beliEth(uint256[] nomor) payable', 'function hargaEth() view returns (uint256)']);
  assert.equal(SEL.hargaEth, iface.getFunction('hargaEth').selector);
  assert.equal(dataBeli(SEL.beli, 370000042), iface.encodeFunctionData('beli', [[370000042]]));
  assert.equal(dataBeli(SEL.beliEth, 1000000007), iface.encodeFunctionData('beliEth', [[1000000007]]));
});

test('pages render for every world, Indonesian and English', async () => {
  for (const d of DUNIA) {
    for (const p of ['/', '/en/', '/galeri/3', '/aula/42', '/mahakarya', `/nft/${nomorAula(42, 7)}/lihat`, '/en/mahakarya']) {
      const r = await worker.fetch(new Request(`https://${d.domain}${p}`), {});
      assert.equal(r.status, 200, `${d.domain}${p}`);
      const h = await r.text();
      assert.ok(h.includes(d.brand), `${d.domain}${p} brand`);
      assert.ok(!/\bAI\b|kecerdasan buatan|artificial intelligence/i.test(h), `${d.domain}${p} mentions AI`);
      assert.ok(!/buyback/i.test(h), `${d.domain}${p} mentions buyback`);
      assert.ok(h.includes('$10'), `${d.domain}${p} price`);
    }
    const m = await (await worker.fetch(new Request(`https://${d.domain}/nft/5`), {})).json();
    assert.equal(m.image, `https://${d.domain}/gambar/5.svg`);
    assert.equal((await worker.fetch(new Request(`https://${d.domain}/gambar/5.svg`), {})).headers.get('content-type'), 'image/svg+xml');
  }
  assert.equal((await worker.fetch(new Request('https://1th.my.id/nft/1000000000'), {})).status, 404);
  assert.equal((await worker.fetch(new Request('https://example.com/'), {})).status, 404);
});

test('contracts live: buy buttons for USDC and ETH, the API names the website contract', async () => {
  const h = await (await worker.fetch(new Request(`https://1th.my.id/nft/${nomorAula(1, 1)}/lihat`), {})).text();
  assert.ok(h.includes('data-mata="usdc"') && h.includes('data-mata="eth"'));
  assert.ok(h.indexOf('/dompet.js') > 0 && h.indexOf('/dompet.js') < h.indexOf('/th.js'), 'wallet chooser loads before th.js');
  const r = await (await worker.fetch(new Request('https://4th.my.id/api/situs'), {})).json();
  assert.equal(r.kontrak, '0xEa5719B4842786f8B83886133459b9bdAACFA5bc');
  assert.equal(r.hargaUsdc, '10000000');
});

test('deploy plan: two deployers through the CREATE2 proxy, nine website addresses, read-only status page', async () => {
  const fs = await import('node:fs');
  const r = JSON.parse(fs.readFileSync(new URL('../public/terbit/rencana.json', import.meta.url), 'utf8'));
  const alamat = JSON.parse(fs.readFileSync(new URL('../src/alamat.json', import.meta.url), 'utf8'));
  assert.equal(r.th.length, 9);
  assert.equal(r.harga, 10_000_000);
  for (const k of r.penerbit) assert.equal(k.penerbit, ethers.getCreate2Address(r.proxy, r.salt, ethers.keccak256(ethers.dataSlice(k.data, 32))));
  r.th.forEach((s, i) => {
    const k = r.penerbit.find((x) => i + 1 >= x.dari && i + 1 <= x.sampai);
    assert.equal(s.alamat, ethers.getCreateAddress({ from: k.penerbit, nonce: i + 2 - k.dari }));
    assert.equal(alamat.situs[s.domain], s.alamat);
  });
  const src = fs.readFileSync(new URL('../public/terbit/terbit.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /eth_sendTransaction|eth_requestAccounts|privateKey|mnemonic|seed/i);
});

test('paintings: only painted numbers are shown, each with its own painting and story', async () => {
  const { gambarLukisan, terlukis } = await import('../src/inti.mjs');
  const worker = (await import('../src/index.mjs')).asli;
  const s = situsDari('2th.my.id');
  const a = nomorAula(3, 0);
  const b = nomorAula(3, 1_000_000);
  const kat = { aula: { 3: [a, b] }, mahakarya: [nomorMahakarya(2)] };
  assert.ok(terlukis(kat, a) && terlukis(kat, nomorMahakarya(2)) && !terlukis(kat, nomorAula(3, 5)) && !terlukis(null, a));
  assert.match(gambarLukisan(s, a, 'QUJD'), /data:image\/webp;base64,QUJD/);
  const isi = new Uint8Array([1, 2, 3, 4]);
  const R2 = {
    [`katalog/2th.my.id.json`]: kat,
    [`karya/2th.my.id/${a}.webp`]: isi, [`karya/2th.my.id/${a}-k.webp`]: isi,
    [`karya/2th.my.id/${a}.json`]: { judul_en: 'Dew on the Fern', judul_id: 'Embun di Pakis', narasi_en: 'A fern at dawn.', narasi_id: 'Pakis di kala fajar.', sifat: { gaya: 'watercolour on paper', palet: 'Sage, Pearl, Moss', suasana: 'Quiet, Fresh', era: 'Timeless morning', subjek: 'A fern holding dew' }, dilukis: '2026-12-22T10:00:00Z' },
  };
  const KARYA = { get: async (k) => (k in R2 ? { arrayBuffer: async () => R2[k].buffer, body: R2[k], json: async () => R2[k] } : null) };
  const svgA = await (await worker.fetch(new Request(`https://2th.my.id/gambar/${a}.svg`), { KARYA })).text();
  assert.match(svgA, /base64,AQIDBA==/);
  assert.doesNotMatch(await (await worker.fetch(new Request(`https://2th.my.id/gambar/${nomorAula(3, 5)}.svg`), { KARYA })).text(), /base64/);
  assert.equal((await worker.fetch(new Request(`https://2th.my.id/karya/2th.my.id/${a}-k.webp`), { KARYA })).headers.get('content-type'), 'image/webp');
  assert.equal((await worker.fetch(new Request(`https://2th.my.id/karya/2th.my.id/${nomorAula(3, 5)}-k.webp`), { KARYA })).status, 404);
  assert.equal((await worker.fetch(new Request(`https://2th.my.id/karya/3th.my.id/${a}-k.webp`), { KARYA })).status, 404);
  const aula = await (await worker.fetch(new Request('https://2th.my.id/aula/3'), { KARYA })).text();
  assert.ok(aula.includes(`/karya/2th.my.id/${a}-k.webp`) && aula.includes(`/karya/2th.my.id/${b}-k.webp`));
  assert.equal((aula.match(/class="karya"/g) ?? []).length, 2); // only the two painted works, never repeats
  const nft = await (await worker.fetch(new Request(`https://2th.my.id/nft/${a}/lihat`), { KARYA })).text();
  assert.ok(nft.includes('Embun di Pakis') && nft.includes('Pakis di kala fajar.'));
  assert.ok(nft.includes('class="sifat"') && nft.includes('Sage, Pearl, Moss') && nft.includes('>Palet<') && nft.includes('>1/1<'));
  const en = await (await worker.fetch(new Request(`https://2th.my.id/en/nft/${a}/lihat`), { KARYA })).text();
  assert.ok(en.includes('Dew on the Fern') && en.includes('A fern at dawn.'));
  const meta = await (await worker.fetch(new Request(`https://2th.my.id/nft/${a}`), { KARYA })).json();
  assert.match(meta.name, /^Dew on the Fern — /);
  assert.match(meta.description, /^A fern at dawn\./);
  assert.ok(meta.attributes.some((x) => x.trait_type === 'Mood' && x.value === 'Quiet, Fresh'));
  assert.deepEqual((await (await worker.fetch(new Request('https://2th.my.id/api/katalog'), { KARYA })).json()).mahakarya, [nomorMahakarya(2)]);
  const kosong = await (await worker.fetch(new Request('https://2th.my.id/aula/4'), { KARYA })).text();
  assert.equal((kosong.match(/class="karya"/g) ?? []).length, 0);
  // owner, 22 Dec 2026: the company's targets stay private: no class wording, no per-class or per-hall target, only real totals
  for (const jalur of ['/', '/en/', '/galeri/1', '/en/galeri/1', '/aula/3', '/en/aula/3', '/mahakarya', `/nft/${a}/lihat`, `/en/nft/${a}/lihat`]) {
    const html = await (await worker.fetch(new Request(`https://2th.my.id${jalur}`), { KARYA })).text();
    assert.doesNotMatch(html, /kelas|class(?!=)|juta|million|1\.000\.000|1,000,000|\/ 100/i, jalur);
  }
  const rumah = await (await worker.fetch(new Request('https://2th.my.id/'), { KARYA })).text();
  assert.match(rumah, /<strong data-hitung="3">3<\/strong> karya di museum ini/); // two hall works + one Masterpiece
  assert.match(aula, /<strong>2<\/strong> karya di aula ini/);
  const meta2 = await (await worker.fetch(new Request(`https://2th.my.id/nft/${b}`), { KARYA })).json();
  assert.ok(!JSON.stringify(meta2).includes('Class'));
});

test('Member Portal and no buyback anywhere on a th website', async () => {
  for (const [jalur, kata] of [['/member', 'Koleksi Saya'], ['/en/member', 'My Collection']]) {
    const html = await (await worker.fetch(new Request(`https://5th.my.id${jalur}`), {})).text();
    assert.ok(html.includes('data-portal') && html.includes(kata) && html.includes('data-masuk'), jalur);
  }
  const rumah = await (await worker.fetch(new Request('https://5th.my.id/'), {})).text();
  assert.ok(rumah.includes('class="nav-member" href="/member"'));
  // owner, 22 Dec 2026: th websites are NFT galleries only; no buyback wording or feature
  for (const d of ['1th.my.id', '5th.my.id', '9th.my.id']) {
    for (const jalur of ['/', '/en/', '/galeri/2', '/aula/12', '/mahakarya', '/member', '/en/member', `/nft/${nomorAula(12, 3)}/lihat`, `/nft/${nomorAula(12, 3)}`, '/api/situs', '/kontrak.json']) {
      const isi = await (await worker.fetch(new Request(`https://${d}${jalur}`), {})).text();
      assert.doesNotMatch(isi, /buy ?back|beli kembali|rebuy|kasir|cashier/i, `${d}${jalur}`);
    }
  }
});

test('looks: the nine websites never share the same home look', async () => {
  const worker = (await import('../src/index.mjs')).asli;
  const rupa = new Set();
  for (let i = 1; i <= 9; i++) {
    const html = await (await worker.fetch(new Request(`https://${i}th.my.id/`), {})).text();
    const m = /<body data-tata="([^"]+)" data-motif="([^"]+)" data-kartu="([^"]+)"/.exec(html);
    assert.ok(m, `${i}th has its look`);
    rupa.add(m[2]); // every site its own moving motif
    assert.match(html, /class="panggung"/);
  }
  assert.equal(rupa.size, 9);
});
