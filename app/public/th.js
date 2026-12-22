/* th websites, in the visitor's browser: sold/available status from Base, and the purchase through the visitor's own wallet.
   No key, seed or password is ever asked for or stored. */
(() => {
  // home stage: crossfading paintings and the museum total counting up (skipped for reduced motion)
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gambar = [...document.querySelectorAll('.slaid img')];
  if (gambar.length > 1 && !tenang) {
    let i = 0;
    setInterval(() => { gambar[i].classList.remove('aktif'); i = (i + 1) % gambar.length; gambar[i].classList.add('aktif'); }, 6000);
  }
  const hitung = document.querySelector('[data-hitung]');
  if (hitung && !tenang) {
    const akhir = Number(hitung.dataset.hitung) || 0;
    const fmt = new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-US' : 'id-ID');
    const mulai = performance.now();
    const langkah = (w) => { const p = Math.min(1, (w - mulai) / 1600); hitung.textContent = fmt.format(Math.round(akhir * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(langkah); };
    requestAnimationFrame(langkah);
  }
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
      document.querySelectorAll(`.karya[data-nomor="${n}"] .status`).forEach((el) => { el.textContent = terjual ? T('Terjual', 'Sold out') : T('Tersedia', 'Available'); el.dataset.terjual = terjual ? '1' : '0'; });
    });
    const el = document.querySelector('.pemilik[data-nomor]');
    if (el) {
      const n = el.dataset.nomor;
      const [o] = await rpc([[s.kontrak, `0x6352211e${uint(n)}`]]);
      if (o && o.length >= 66) {
        const a = `0x${o.slice(-40)}`;
        el.innerHTML = `<a href="https://basescan.org/token/${s.kontrak}?a=${n}" rel="noopener">${a.slice(0, 6)}…${a.slice(-4)}</a>`;
        const kotak = document.querySelector('.beli');
        if (kotak) kotak.outerHTML = `<p class="terjual">${T('Terjual', 'Sold out')}</p>`;
      } else el.textContent = T('Belum dimiliki', 'Not owned yet');
    }
  }

  let terpilih = null; // the wallet the visitor picked on this page
  async function dompet() {
    const eth = terpilih || (terpilih = await window.thDompet.pilih(data.lang));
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
  // beli(uint256[]) / beliEth(uint256[]) with one number
  const SEL = { beli: '0x17a2403e', beliEth: '0xca74e1ce', hargaEth: '0xb6212ec2' };
  const dataBeli = (sel, n) => `${sel}${uint(32)}${uint(1)}${uint(n)}`;

  async function beli(tombol) {
    const kotak = tombol.closest('.beli');
    const pesan = kotak.querySelector('.pesan');
    const tulis = (t) => { pesan.textContent = t; };
    kotak.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try {
      const mata = tombol.dataset.mata;
      const s = await situs();
      if (!s.kontrak) throw new Error(T('Penjualan belum dibuka.', 'Sales are not open yet.'));
      const n = Number(kotak.dataset.nomor);
      const { eth, akun } = await dompet();
      const tx = { from: akun, to: s.kontrak };
      if (mata === 'usdc') {
        const harga = BigInt(s.hargaUsdc);
        const [izin] = await rpc([[s.usdc, `0xdd62ed3e${addr(akun)}${addr(s.kontrak)}`]]);
        if (!izin || BigInt(izin) < harga) {
          tulis(T('Setujui pembayaran 10 USDC di dompet Anda…', 'Approve the 10 USDC payment in your wallet…'));
          const h = await eth.request({ method: 'eth_sendTransaction', params: [{ from: akun, to: s.usdc, data: `0x095ea7b3${addr(s.kontrak)}${uint(harga)}` }] });
          await tunggu(eth, h);
        }
        tx.data = dataBeli(SEL.beli, n);
        tulis(T('Konfirmasi pembayaran 10 USDC di dompet Anda…', 'Confirm the payment of 10 USDC in your wallet…'));
      } else {
        tulis(T('Membaca harga ETH…', 'Reading the ETH price…'));
        const [h] = await rpc([[s.kontrak, SEL.hargaEth]]);
        if (!h) throw new Error(T('Harga ETH belum tersedia, coba lagi sebentar.', 'The ETH price is not available, please try again shortly.'));
        const kirim = (BigInt(h) * 101n) / 100n; // 1 % margin for price moves; the contract returns any surplus
        tx.data = dataBeli(SEL.beliEth, n);
        tx.value = `0x${kirim.toString(16)}`;
        tulis(T(`Konfirmasi ${(Number(kirim) / 1e18).toFixed(6)} ETH di dompet Anda (kelebihan dikembalikan)…`, `Confirm ${(Number(kirim) / 1e18).toFixed(6)} ETH in your wallet (any surplus is returned)…`));
      }
      const h = await eth.request({ method: 'eth_sendTransaction', params: [tx] });
      tulis(T('Menunggu konfirmasi jaringan…', 'Waiting for the network…'));
      await tunggu(eth, h);
      tulis(T('Berhasil. NFT ini sekarang milik Anda.', 'Done. This NFT is now yours.'));
      setTimeout(status, 3000);
    } catch (e) {
      tulis(e?.code === 4001 ? T('Dibatalkan.', 'Cancelled.') : e?.message || String(e));
      kotak.querySelectorAll('button').forEach((b) => { b.disabled = false; });
    }
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('.beli button[data-mata]');
    if (b) beli(b);
  });
  status().catch(() => {});
})();
