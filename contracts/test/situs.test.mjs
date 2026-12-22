/** ThSitus721: one contract per th website, halls and Masterpieces as token ranges, lazy mint by the Kas only. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ganache from 'ganache';
import { ethers } from 'ethers';

const baca = (n) => JSON.parse(readFileSync(new URL(`../out/${n}.json`, import.meta.url), 'utf8'));
const art = { situs: baca('ThSitus721'), kas: baca('KasTiruan') };
const MAHAKARYA = 1_000_000_000n;
let server, provider, w, kas, situs;

async function pasang(a, ...args) {
  const c = await new ethers.ContractFactory(a.abi, a.bytecode, w[0]).deploy(...args);
  await c.waitForDeployment();
  return c;
}
async function gagal(janji, nama) {
  await assert.rejects(janji, (err) => {
    let n = err?.revert?.name ?? '';
    if (!n && err?.data) { try { n = situs.interface.parseError(err.data)?.name ?? ''; } catch { n = ''; } }
    if (nama && n !== nama && !String(err?.message ?? '').includes(nama)) assert.fail(`diharapkan ${nama}, didapat ${n || err?.message}`);
    return true;
  });
}
const tunggu = async (tx) => (await tx).wait();

before(async () => {
  server = ganache.server({ logging: { quiet: true }, chain: { chainId: 8453, hardfork: 'shanghai' }, wallet: { totalAccounts: 6, defaultBalance: 100 } });
  await server.listen(18661);
  provider = new ethers.JsonRpcProvider('http://127.0.0.1:18661', undefined, { pollingInterval: 50, cacheTimeout: -1 });
  w = await Promise.all([0, 1, 2, 3, 4, 5].map((i) => provider.getSigner(i)));
  kas = await pasang(art.kas);
  situs = await pasang(art.situs, 'AURELITH', 'AURE', '1th.my.id', 'https://1th.my.id/nft/', 'https://1th.my.id/kontrak.json', await kas.getAddress(), w[5].address);
});
after(async () => { await server?.close(); });

test('identity, royalty 2.5 % and fixed metadata addresses', async () => {
  assert.equal(await situs.name(), 'AURELITH');
  assert.equal(await situs.situs(), '1th.my.id');
  assert.equal(await situs.contractURI(), 'https://1th.my.id/kontrak.json');
  const [penerima, jumlah] = await situs.royaltyInfo(1n, 1_000_000n);
  assert.equal(penerima, w[5].address);
  assert.equal(jumlah, 25_000n);
  assert.ok(await situs.supportsInterface('0x2a55205a'));
  assert.ok(await situs.supportsInterface('0x80ac58cd'));
});

test('token ranges: 100 halls of 10,000,000 and 100 Masterpieces, nothing else (TEST 12)', async () => {
  for (const n of [0n, 9_999_999n, 10_000_000n, 999_999_999n, MAHAKARYA + 1n, MAHAKARYA + 100n]) assert.equal(await situs.sah(n), true, `${n}`);
  for (const n of [MAHAKARYA, MAHAKARYA + 101n, 2n ** 255n]) assert.equal(await situs.sah(n), false, `${n}`);
  let [m, g, a, u] = await situs.letak(0n);
  assert.deepEqual([m, g, a, u], [false, 1n, 1n, 0n]);
  [m, g, a, u] = await situs.letak(999_999_999n);
  assert.deepEqual([m, g, a, u], [false, 10n, 10n, 9_999_999n]);
  [m, g, a, u] = await situs.letak(37n * 10_000_000n + 42n);
  assert.deepEqual([m, g, a, u], [false, 4n, 8n, 42n]);
  [m, g, a, u] = await situs.letak(MAHAKARYA + 91n);
  assert.deepEqual([m, g, a, u], [true, 0n, 0n, 91n]);
  await gagal(situs.letak(MAHAKARYA), 'NomorTidakSah');
  await gagal(kas.cetak.staticCall(await situs.getAddress(), w[1].address, MAHAKARYA + 101n), 'NomorTidakSah');
});

test('only the Kas mints, each number exists once', async () => {
  await gagal(situs.connect(w[1]).cetak.staticCall(w[1].address, 5n), 'BukanKas');
  await tunggu(kas.cetak(await situs.getAddress(), w[1].address, 5n));
  assert.equal(await situs.ownerOf(5n), w[1].address);
  assert.equal(await situs.ada(5n), true);
  assert.equal(await situs.ada(6n), false);
  assert.equal(await situs.tokenURI(5n), 'https://1th.my.id/nft/5');
  await assert.rejects(kas.cetak(await situs.getAddress(), w[2].address, 5n));
  await tunggu(kas.cetak(await situs.getAddress(), w[1].address, MAHAKARYA + 1n));
  assert.equal(await situs.ownerOf(MAHAKARYA + 1n), w[1].address);
});

test('every transfer is reported to the Kas, wallet to wallet too (Address 1 → 4)', async () => {
  const s = await situs.getAddress();
  const awal = await kas.jumlahLaporan();
  await tunggu(situs.connect(w[1]).transferFrom(w[1].address, w[2].address, 5n));
  await tunggu(situs.connect(w[2]).transferFrom(w[2].address, w[3].address, 5n));
  await tunggu(situs.connect(w[3]).transferFrom(w[3].address, w[4].address, 5n));
  assert.equal(await kas.jumlahLaporan(), awal + 3n);
  assert.equal(await kas.urutan(s, 5n), 4n);
  const terakhir = await kas.laporan(awal + 2n);
  assert.deepEqual([terakhir.dari, terakhir.ke, terakhir.nomor], [w[3].address, w[4].address, 5n]);
});

test('nothing can be changed after deployment: no owner, no admin functions', async () => {
  const fungsi = situs.interface.fragments.filter((f) => f.type === 'function' && f.stateMutability !== 'view' && f.stateMutability !== 'pure').map((f) => f.name).sort();
  assert.deepEqual(fungsi, ['approve', 'cetak', 'safeTransferFrom', 'safeTransferFrom', 'setApprovalForAll', 'transferFrom'].sort());
});
