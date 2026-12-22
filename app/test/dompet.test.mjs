import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

// dompet.js runs in a small stand-in window: the links that open the page inside each wallet app
function muat(tambahan = {}) {
  const pendengar = {};
  const win = {
    addEventListener: (n, f) => { (pendengar[n] ||= []).push(f); },
    removeEventListener: () => {},
    dispatchEvent: (e) => { (pendengar[e.type] || []).forEach((f) => f(e)); },
    Event: class { constructor(type) { this.type = type; } },
    navigator: { userAgent: 'Mozilla/5.0 (iPhone)' },
    location: { href: 'https://1th.my.id/nft/5/lihat', origin: 'https://1th.my.id' },
    setTimeout,
    ...tambahan,
  };
  win.window = win;
  vm.runInNewContext(readFileSync(new URL('../public/dompet.js', import.meta.url), 'utf8'), win);
  return { win, umumkan: (detail) => (pendengar['eip6963:announceProvider'] || []).forEach((f) => f({ detail })) };
}

test('wallet apps: each one opens this page in its own browser', () => {
  const { win } = muat();
  const u = 'https://1th.my.id/nft/5/lihat';
  const t = Object.fromEntries(win.thDompet.tautan(u).map((x) => [x.n, x.buka]));
  assert.equal(t.MetaMask, 'https://link.metamask.io/dapp/1th.my.id/nft/5/lihat');
  assert.equal(t['Coinbase Wallet / Base'], `https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(u)}`);
  assert.equal(t['Trust Wallet'], `https://link.trustwallet.com/open_url?coin_id=60&url=${encodeURIComponent(u)}`);
  assert.equal(t['OKX Wallet'], `https://web3.okx.com/download?deeplink=${encodeURIComponent(`okx://wallet/dapp/url?dappUrl=${encodeURIComponent(u)}`)}`);
  assert.equal(t['Bitget Wallet'], `https://bkcode.vip?action=dapp&url=${encodeURIComponent(u)}`);
  assert.equal(t.Phantom, `https://phantom.com/ul/browse/${encodeURIComponent(u)}?ref=${encodeURIComponent('https://1th.my.id')}`);
  for (const x of win.thDompet.tautan(u)) assert.match(x.pasang, /^https:\/\//);
});

test('one wallet in the browser is used straight away, EIP-6963 or window.ethereum', async () => {
  const injeksi = { request: async () => [] };
  const a = muat({ ethereum: injeksi });
  assert.equal(await a.win.thDompet.pilih('id'), injeksi);
  const b = muat();
  const satu = { request: async () => [] };
  b.umumkan({ info: { uuid: 'u1', name: 'Rabby', rdns: 'io.rabby' }, provider: satu });
  assert.equal(await b.win.thDompet.pilih('en'), satu);
});

test('the QR code library is served next to the chooser', () => {
  const qr = readFileSync(new URL('../public/qr.js', import.meta.url), 'utf8');
  assert.match(qr, /MIT License/);
  const win = {};
  win.window = win;
  vm.runInNewContext(`${qr};window.__qr=__qr;`, win);
  const k = win.__qr.qrcode(0, 'M');
  k.addData('https://1th.my.id/nft/5/lihat');
  k.make();
  assert.match(k.createSvgTag({ cellSize: 4, margin: 2, scalable: true }), /^<svg/);
  assert.ok(existsSync(new URL('../public/dompet.js', import.meta.url)));
});
