/** The th websites hand every painted work over to axto.io (owner, 22–23 Dec 2026) and read nothing from storage. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import PINDAH from '../src/pindah.json' with { type: 'json' };
import worker from '../src/index.mjs';

const tanya = (u, env = {}) => worker.fetch(new Request(u), env);

test('every painted work has a new home at axto.io', () => {
  const semua = Object.values(PINDAH.situs).reduce((a, s) => a + s.nomor.length, 0);
  assert.equal(Object.keys(PINDAH.situs).length, 9);
  assert.equal(semua, 99);
  assert.equal(PINDAH.tujuan, 'https://axto.io');
});

test('pages, token metadata and pictures point to axto.io', async () => {
  const n = PINDAH.situs['1th.my.id'].nomor[0];
  const cek = async (u, ke, status) => { const r = await tanya(u); assert.equal(r.status, status, u); assert.equal(r.headers.get('location'), ke, u); };
  await cek('https://1th.my.id/', 'https://axto.io/paviliun/aurelith/', 302);
  await cek('https://1th.my.id/en/galeri/3', 'https://axto.io/en/paviliun/aurelith/', 302);
  await cek('https://9th.my.id/aula/42', 'https://axto.io/paviliun/ethereon/', 302);
  await cek(`https://1th.my.id/nft/${n}/lihat`, `https://axto.io/paviliun/aurelith/${n}/`, 301);
  await cek(`https://1th.my.id/nft/${n}`, `https://axto.io/media/dunia/aurelith/${n}.json`, 301);
  await cek(`https://1th.my.id/gambar/${n}.svg`, `https://axto.io/media/dunia/aurelith/${n}.webp`, 301);
  await cek(`https://1th.my.id/karya/1th.my.id/${n}-k.webp`, `https://axto.io/media/dunia/aurelith/${n}-k.webp`, 301);
});

test('a number never painted keeps its generated metadata, and storage is never read', async () => {
  const KARYA = { get: async () => { throw new Error('storage read'); } };
  const r = await tanya('https://2th.my.id/nft/123456789', { KARYA });
  assert.equal(r.status, 200);
  const m = await r.json();
  assert.equal(m.image, 'https://2th.my.id/gambar/123456789.svg');
  assert.equal((await tanya('https://2th.my.id/gambar/123456789.svg', { KARYA })).headers.get('content-type'), 'image/svg+xml');
  assert.equal((await tanya('https://2th.my.id/kontrak.json', { KARYA })).status, 200);
});
