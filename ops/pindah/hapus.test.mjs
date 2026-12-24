import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yangDihapus } from './hapus.mjs';

test('only the archived works leave R2; the engine bookkeeping and other data stay', () => {
  const kunci = ['karya/1th.my.id/0.webp', 'karya/1th.my.id/0-k.webp', 'karya/1th.my.id/0.json', 'karya/1th.my.id/7.webp',
    'aula/1th.my.id/00.webp', 'aula/1th.my.id/03.webp', 'katalog/1th.my.id.json', 'judul/1th.my.id/g1.json',
    'antrean/kaggle.json', 'penulis-mitra/jatah/2026-12-24.json', 'lain/x'];
  const punya = (d, n) => d === '1th.my.id' && (n === 0 || n === 30_000_000);
  assert.deepEqual(yangDihapus(kunci, punya), ['karya/1th.my.id/0.webp', 'karya/1th.my.id/0-k.webp', 'karya/1th.my.id/0.json', 'aula/1th.my.id/00.webp', 'aula/1th.my.id/03.webp']);
});
