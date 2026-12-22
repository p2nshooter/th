/** ThSitus721: one contract per th website, fixed price in USDC or ETH paid straight to the payee, no buyback. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ganache from 'ganache';
import { ethers } from 'ethers';

const baca = (n) => JSON.parse(readFileSync(new URL(`../out/${n}.json`, import.meta.url), 'utf8'));
const MAHAKARYA = 1_000_000_000n;
const HARGA = 10_000_000n; // $10
let server, p, w, situs, usdc, feed, tolak, penerima;

const pasang = async (n, ...a) => (await new ethers.ContractFactory(baca(n).abi, baca(n).bytecode, w[0]).deploy(...a)).waitForDeployment();
const tunggu = async (tx) => (await tx).wait();
async function gagal(janji, nama) {
  try { await janji; } catch (e) {
    const d = [e?.data, e?.info?.error?.data, e?.error?.data].find((x) => typeof x === 'string' && x.startsWith('0x'));
    let n = e?.revert?.name ?? '';
    if (!n && d) { try { n = situs.interface.parseError(d)?.name ?? ''; } catch { n = ''; } }
    if (nama) assert.ok(n === nama || String(e?.message).includes(nama), `diharapkan ${nama}, didapat ${n || e?.message}`);
    return;
  }
  assert.fail(`seharusnya ditolak: ${nama}`);
}
const sekarang = async () => (await p.getBlock('latest')).timestamp;

before(async () => {
  server = ganache.server({ logging: { quiet: true }, chain: { chainId: 8453, hardfork: 'shanghai' }, wallet: { totalAccounts: 6, defaultBalance: 100 } });
  await server.listen(18661);
  p = new ethers.JsonRpcProvider('http://127.0.0.1:18661', undefined, { pollingInterval: 50, cacheTimeout: -1 });
  w = await Promise.all([0, 1, 2, 3, 4, 5].map((i) => p.getSigner(i)));
  penerima = ethers.Wallet.createRandom().address;
  usdc = await pasang('UsdcTiruan');
  feed = await pasang('HargaTiruan');
  await tunggu(feed.atur(3000n * 10n ** 8n, await sekarang()));
  situs = await pasang('ThSitus721', 'AURELITH', '1th.my.id', penerima, await usdc.getAddress(), await feed.getAddress(), HARGA);
  tolak = await pasang('TolakEth');
  for (const s of w.slice(1)) await tunggu(usdc.mint(s.address, 1_000_000_000n));
});
after(async () => { await server?.close(); });

test('identity, royalty 2.5 % to the payee, fixed metadata addresses', async () => {
  assert.equal(await situs.name(), 'AURELITH');
  assert.equal(await situs.symbol(), 'AURELITH');
  assert.equal(await situs.situs(), '1th.my.id');
  assert.equal(await situs.contractURI(), 'https://1th.my.id/kontrak.json');
  assert.equal(await situs.HARGA(), HARGA);
  const [k, j] = await situs.royaltyInfo(1n, 1_000_000n);
  assert.equal(k, penerima); assert.equal(j, 25_000n);
  assert.ok(await situs.supportsInterface('0x2a55205a'));
  assert.ok(await situs.supportsInterface('0x80ac58cd'));
});

test('token ranges: 100 halls of 10,000,000 and 100 Masterpieces, nothing else (site maps hall/gallery)', async () => {
  for (const n of [0n, 9_999_999n, 10_000_000n, 999_999_999n, MAHAKARYA + 1n, MAHAKARYA + 100n]) assert.equal(await situs.sah(n), true, `${n}`);
  for (const n of [MAHAKARYA, MAHAKARYA + 101n, 2n ** 255n]) assert.equal(await situs.sah(n), false, `${n}`);
});

test('buy with USDC: $10 each straight to the payee, batch, contract holds nothing, sold = ada()', async () => {
  const b = w[1];
  await tunggu(usdc.connect(b).approve(await situs.getAddress(), HARGA * 3n));
  await tunggu(situs.connect(b).beli([5n, 10_000_000n, MAHAKARYA + 7n]));
  assert.equal(await usdc.balanceOf(penerima), HARGA * 3n);
  assert.equal(await usdc.balanceOf(await situs.getAddress()), 0n);
  for (const n of [5n, 10_000_000n, MAHAKARYA + 7n]) { assert.equal(await situs.ownerOf(n), b.address); assert.equal(await situs.ada(n), true); }
  assert.equal(await situs.ada(6n), false);
  assert.equal(await situs.tokenURI(5n), 'https://1th.my.id/nft/5');
});

test('buy with ETH at the Chainlink price, surplus returned, payee gets exactly the price', async () => {
  const b = w[2];
  const satu = await situs.hargaEth();
  assert.equal(satu, (HARGA * 10n ** 18n * 10n ** 8n + 3000n * 10n ** 8n * 10n ** 6n - 1n) / (3000n * 10n ** 8n * 10n ** 6n));
  const s0 = await p.getBalance(b.address);
  const r = await tunggu(situs.connect(b).beliEth([20n, 21n], { value: satu * 2n + 10n ** 15n }));
  assert.equal(await p.getBalance(penerima), satu * 2n);
  assert.equal(s0 - (await p.getBalance(b.address)) - r.gasUsed * r.gasPrice, satu * 2n);
  assert.equal(await p.getBalance(await situs.getAddress()), 0n);
  await gagal(situs.connect(b).beliEth.staticCall([22n], { value: satu - 1n }), 'EthKurang');
});

test('refused: sold twice, invalid number, empty list, no USDC approval, stale or bad ETH price', async () => {
  const b = w[3];
  await tunggu(usdc.connect(b).approve(await situs.getAddress(), HARGA * 10n));
  await gagal(situs.connect(b).beli.staticCall([5n]), 'ERC721InvalidSender');
  await gagal(situs.connect(b).beli.staticCall([MAHAKARYA]), 'NomorTidakSah');
  await gagal(situs.connect(b).beli.staticCall([]), 'Kosong');
  await gagal(situs.connect(w[4]).beli.staticCall([30n]), '0xfb8f41b2'); // ERC20InsufficientAllowance
  await tunggu(feed.atur(3000n * 10n ** 8n, (await sekarang()) - 3601));
  await gagal(situs.hargaEth(), 'HargaEthTidakSah');
  await tunggu(feed.atur(0n, await sekarang()));
  await gagal(situs.hargaEth(), 'HargaEthTidakSah');
  await tunggu(feed.atur(3000n * 10n ** 8n, await sekarang()));
});

test('no buyback, no admin: transfers are plain ERC-721, nothing else can be changed', async () => {
  const b = w[1];
  await tunggu(situs.connect(b).transferFrom(b.address, w[4].address, 5n));
  assert.equal(await situs.ownerOf(5n), w[4].address);
  const fungsi = baca('ThSitus721').abi.filter((x) => x.type === 'function' && !['view', 'pure'].includes(x.stateMutability)).map((x) => x.name).sort();
  assert.deepEqual(fungsi, ['approve', 'beli', 'beliEth', 'safeTransferFrom', 'safeTransferFrom', 'setApprovalForAll', 'transferFrom']);
});
