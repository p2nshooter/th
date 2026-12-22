/* th websites, in the visitor's browser: sold/available status from Base, and the purchase through the visitor's own wallet.
   No key, seed or password is ever asked for or stored. */
(() => {
  const data = JSON.parse(document.getElementById('th-data')?.textContent || '{}');
  const en = data.lang === 'en';
  const T = (id, e) => (en ? e : id);
  const RPC = 'https://mainnet.base.org';
  const BASE = '0x2105';
  const pad = (h) => h.replace(/^0x/, '').padStart(64, '0');
  const uint = (v) => pad(BigInt(v).toString(16));
  const addr = (a) => pad(a.toLowerCase());
  let info = null;

  async function situs() {
    if (!info) info = await (await fetch('/api/situs')).json();
    return info;
  }
  async function rpc(calls) {
    const r = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(calls.map((c, i) => ({ jsonrpc: '2.0', id: i, method: 'eth_call', params: [{ to: c[0], data: c[1] }, 'latest'] }))) });
    const j = await r.json();
    const m = new Map(j.map((x) => [x.id, x]));
    return calls.map((_, i) => m.get(i)?.result ?? null);
  }

  // status of the works on this page: sold or available, and the owner on a work's own page
  async function status() {
    const s = await situs();
    if (!s.kontrak || !data.nomor?.length) return;
    const nomor = data.nomor.slice(0, 200);
    const ada = await rpc(nomor.map((n) => [s.kontrak, `0xcf23e1d4${uint(n)}`]));
    nomor.forEach((n, i) => {
      const terjual = ada[i] && BigInt(ada[i]) !== 0n;
      document.querySelectorAll(`.karya[data-nomor="${n}"] .status`).forEach((el) => { el.textContent = terjual ? T('Terjual', 'Sold') : T('Tersedia', 'Available'); el.dataset.terjual = terjual ? '1' : '0'; });
    });
    const el = document.querySelector('.pemilik[data-nomor]');
    if (el) {
      const n = el.dataset.nomor;
      const [o] = await rpc([[s.kontrak, `0x6352211e${uint(n)}`]]);
      if (o && o.length >= 66) {
        const a = `0x${o.slice(-40)}`;
        el.innerHTML = `<a href="https://basescan.org/token/${s.kontrak}?a=${n}" rel="noopener">${a.slice(0, 6)}…${a.slice(-4)}</a>`;
        document.querySelector('.beli')?.setAttribute('hidden', '');
      } else el.textContent = T('Belum dimiliki', 'Not owned yet');
    }
  }

  async function dompet() {
    const eth = window.ethereum;
    if (!eth) throw new Error(T('Dompet tidak ditemukan. Buka halaman ini di aplikasi dompet atau pasang ekstensi dompet.', 'No wallet found. Open this page in a wallet app or install a wallet extension.'));
    const [akun] = await eth.request({ method: 'eth_requestAccounts' });
    const chain = await eth.request({ method: 'eth_chainId' });
    if (chain !== BASE) {
      try { await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: BASE }] }); } catch (e) {
        if (e?.code === 4902) await eth.request({ method: 'wallet_addEthereumChain', params: [{ chainId: BASE, chainName: 'Base', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: [RPC], blockExplorerUrls: ['https://basescan.org'] }] });
        else throw e;
      }
    }
    return { eth, akun };
  }
  async function tunggu(eth, hash) {
    for (let i = 0; i < 90; i++) {
      const r = await eth.request({ method: 'eth_getTransactionReceipt', params: [hash] });
      if (r) { if (r.status !== '0x1') throw new Error(T('Transaksi gagal.', 'Transaction failed.')); return r; }
      await new Promise((t) => setTimeout(t, 2000));
    }
    throw new Error(T('Transaksi belum terkonfirmasi. Periksa dompet Anda.', 'Transaction not confirmed yet. Check your wallet.'));
  }
  function dataBeli(k, sig) {
    // beli((address,address,uint256,uint256,bool,uint16,uint16,bool,uint64,uint256),bytes)
    const tuple = [addr(k.pembeli), addr(k.galeri), uint(k.nomor), uint(k.harga), uint(k.eth ? 1 : 0), uint(k.g), uint(k.v), uint(k.gift ? 1 : 0), uint(k.batas), uint(k.nonce)].join('');
    const s = sig.replace(/^0x/, '');
    const off = uint(32 * 11);
    const panjang = uint(s.length / 2);
    const isi = s.padEnd(Math.ceil(s.length / 64) * 64, '0');
    return `0xe238f58d${tuple}${off}${panjang}${isi}`;
  }

  async function beli(tombol) {
    const kotak = tombol.closest('.beli');
    const pesan = kotak.querySelector('.pesan');
    const tulis = (t) => { pesan.textContent = t; };
    kotak.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try {
      const mata = tombol.dataset.mata;
      const { eth, akun } = await dompet();
      tulis(T('Meminta harga…', 'Getting the price…'));
      const r = await fetch('/api/kutipan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pembeli: akun, nomor: Number(kotak.dataset.nomor), mata }) });
      const q = await r.json();
      if (!r.ok) throw new Error(q.galat || 'error');
      const k = q.kutipan;
      if (mata === 'usdc') {
        const [izin] = await rpc([[q.usdc, `0xdd62ed3e${addr(akun)}${addr(q.kas)}`]]);
        if (!izin || BigInt(izin) < BigInt(k.harga)) {
          tulis(T('Setujui pembayaran USDC di dompet Anda…', 'Approve the USDC payment in your wallet…'));
          const h = await eth.request({ method: 'eth_sendTransaction', params: [{ from: akun, to: q.usdc, data: `0x095ea7b3${addr(q.kas)}${uint(k.harga)}` }] });
          await tunggu(eth, h);
        }
      }
      tulis(mata === 'eth' ? T(`Konfirmasi pembayaran ${(Number(k.harga) / 1e18).toFixed(6)} ETH di dompet Anda…`, `Confirm the payment of ${(Number(k.harga) / 1e18).toFixed(6)} ETH in your wallet…`) : T(`Konfirmasi pembayaran ${(Number(k.harga) / 1e6).toLocaleString('id-ID')} USDC di dompet Anda…`, `Confirm the payment of ${(Number(k.harga) / 1e6).toLocaleString('en-US')} USDC in your wallet…`));
      const tx = { from: akun, to: q.kas, data: dataBeli(k, q.tandaTangan) };
      if (mata === 'eth') tx.value = `0x${BigInt(k.harga).toString(16)}`;
      const h = await eth.request({ method: 'eth_sendTransaction', params: [tx] });
      tulis(T('Menunggu konfirmasi jaringan…', 'Waiting for the network…'));
      await tunggu(eth, h);
      tulis(T('Berhasil. NFT ini sekarang milik Anda.', 'Done. This NFT is now yours.'));
      setTimeout(status, 3000);
    } catch (e) {
      tulis(e?.message || String(e));
      kotak.querySelectorAll('button').forEach((b) => { b.disabled = false; });
    }
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('.beli button[data-mata]');
    if (b) beli(b);
  });
  status().catch(() => {});
})();
