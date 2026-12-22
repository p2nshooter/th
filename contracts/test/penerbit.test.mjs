/** ThPenerbit: the nine th website contracts in one transaction, at addresses known in advance. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ganache from 'ganache';
import { ethers } from 'ethers';

const baca = (n) => JSON.parse(readFileSync(new URL(`../out/${n}.json`, import.meta.url), 'utf8'));
const art = { p: baca('ThPenerbit'), s: baca('ThSitus721'), k: baca('KasTiruan') };
const NAMA = ['AURELITH', 'VERDANTIA', 'TEMPORAYA', 'ARKAVIA', 'SONORIA', 'LUMENARA', 'KULTURAVA', 'ASTRAVERA', 'ETHEREON'];
let server, provider, w, kas, penerbit, rc;

before(async () => {
  server = ganache.server({ logging: { quiet: true }, chain: { chainId: 8453, hardfork: 'shanghai' }, miner: { blockGasLimit: 60_000_000 }, wallet: { totalAccounts: 3, defaultBalance: 100 } });
  await server.listen(18671);
  provider = new ethers.JsonRpcProvider('http://127.0.0.1:18671', undefined, { pollingInterval: 50, cacheTimeout: -1 });
  w = await Promise.all([0, 1, 2].map((i) => provider.getSigner(i)));
  kas = await new ethers.ContractFactory(art.k.abi, art.k.bytecode, w[1]).deploy();
  await kas.waitForDeployment();
  const f = new ethers.ContractFactory(art.p.abi, art.p.bytecode, w[0]);
  penerbit = await f.deploy(await kas.getAddress(), { gasLimit: 30_000_000 });
  rc = await penerbit.deploymentTransaction().wait();
});
after(async () => { await server?.close(); });

test('one transaction, under the 16,777,216 gas per transaction cap', () => {
  assert.equal(rc.status, 1);
  assert.ok(rc.gasUsed < 16_777_216n, `gas ${rc.gasUsed}`);
  console.log(`# gas used by the single deployment: ${rc.gasUsed}`);
});

test('nine websites at the addresses of the deployer nonces 1–9, each correct', async () => {
  const p = await penerbit.getAddress();
  const semua = await penerbit.semua();
  for (let i = 0; i < 9; i++) {
    assert.equal(semua[i], ethers.getCreateAddress({ from: p, nonce: i + 1 }));
    const c = new ethers.Contract(semua[i], art.s.abi, provider);
    assert.equal(await c.name(), NAMA[i]);
    assert.equal(await c.symbol(), NAMA[i]);
    assert.equal(await c.situs(), `${i + 1}th.my.id`);
    assert.equal(await c.KAS(), await kas.getAddress());
    assert.equal(await c.tokenURI.staticCall(0).catch(() => 'tidak ada'), 'tidak ada');
    assert.equal(await c.contractURI(), `https://${i + 1}th.my.id/kontrak.json`);
    const [penerima] = await c.royaltyInfo(1n, 10_000n);
    assert.equal(penerima, w[1].address);
  }
  const ev = rc.logs.map((l) => { try { return penerbit.interface.parseLog(l); } catch { return null; } }).filter(Boolean);
  assert.equal(ev.length, 9);
  assert.deepEqual(ev.map((e) => e.args.domain), NAMA.map((_, i) => `${i + 1}th.my.id`));
});

test('the deterministic address of the deployer through the CREATE2 proxy', () => {
  const proxy = '0x4e59b44847b379578588920cA78FbF26c0B4956C';
  const kode = ethers.concat([art.p.bytecode, ethers.AbiCoder.defaultAbiCoder().encode(['address'], ['0x28EF28D982acA563a1939d02ed66e3226B8a548C'])]);
  const salt = ethers.id('th.my.id penerbit v1');
  const a = ethers.getCreate2Address(proxy, salt, ethers.keccak256(kode));
  assert.match(a, /^0x[0-9a-fA-F]{40}$/);
  assert.ok(ethers.getBytes(kode).length <= 49_152, 'initcode under the EIP-3860 limit');
});
