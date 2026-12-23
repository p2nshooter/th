import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { verifyOidc, estimate, allocation, BATAS, AUDIENCE } from '../src/index.mjs';

const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
async function signed(claims) {
  const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1' };
  const h = b64u({ alg: 'RS256', kid: 'k1' }), p = b64u(claims);
  const sig = Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(`${h}.${p}`))).toString('base64url');
  return { token: `${h}.${p}.${sig}`, fetchImpl: async () => ({ json: async () => ({ keys: [jwk] }) }) };
}
const now = Date.now();
const base = { iss: 'https://token.actions.githubusercontent.com', aud: AUDIENCE, repository: 'p2nshooter/ulyah.com', exp: Math.floor(now / 1000) + 300, iat: Math.floor(now / 1000) - 5 };

test('accepts a token from the ulyah.com article engine', async () => {
  const { token, fetchImpl } = await signed(base);
  assert.equal((await verifyOidc(token, fetchImpl, now)).repository, 'p2nshooter/ulyah.com');
});
test('refuses another repository, another audience and an expired token', async () => {
  for (const bad of [{ repository: 'someone/else' }, { aud: 'pelukis' }, { exp: Math.floor(now / 1000) - 10 }]) {
    const { token, fetchImpl } = await signed({ ...base, ...bad });
    await assert.rejects(verifyOidc(token, fetchImpl, now + 7_200_000 * 0));
  }
});
test('refuses calls without a token', async () => {
  const r = await worker.fetch(new Request('https://x/jatah'), {});
  assert.equal(r.status, 401);
});
test('estimates are conservative and an image counts 230 neurons', () => {
  assert.equal(estimate('@cf/black-forest-labs/flux-1-schnell'), 230);
  assert.ok(estimate('@cf/google/gemma-4-26b-a4b-it', { masuk: 1000, keluar: 3000 }) > 200);
});
test('allocation uses the ledger when the real usage is not configured, and never exceeds the limit', async () => {
  const store = new Map([[`penulis-mitra/jatah/${new Date(now).toISOString().slice(0, 10)}.json`, JSON.stringify({ terpakai: 8800 })]]);
  const env = { STORE: { get: async (k) => (store.has(k) ? { json: async () => JSON.parse(store.get(k)) } : null) } };
  const a = await allocation(env, now);
  assert.equal(a.terpakai, 8800);
  assert.equal(a.sisa, BATAS - 8800);
  assert.equal(a.nyata, false);
});
test('an account without R2 keeps the ledger in Workers KV', async () => {
  const kv = new Map([[`penulis-mitra/jatah/${new Date(now).toISOString().slice(0, 10)}.json`, { terpakai: 5000 }]]);
  const env = { LEDGER: { get: async (k, type) => (type === 'json' ? kv.get(k) ?? null : null) } };
  const a = await allocation(env, now);
  assert.equal(a.terpakai, 5000);
  assert.equal(a.sisa, BATAS - 5000);
});
