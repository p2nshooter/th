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

  // Member Portal: the visitor's wallet is the membership card; the address is kept only for this browser tab
  const portal = document.querySelector('[data-portal]');
  if (portal) {
    const tx = data.teks || {};
    const pre = en ? '/en' : '';
    const $ = (q) => portal.querySelector(q);
    const pesan = (t) => { $('[data-pesan]').textContent = t || ''; };
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    async function tampil(akun, milikSendiri) {
      $('[data-akun]').hidden = false;
      $('[data-alamat-akun]').textContent = `${akun.slice(0, 6)}…${akun.slice(-4)}`;
      $('[data-keluar]').hidden = !milikSendiri;
      $('[data-koleksi]').innerHTML = '';
      pesan(tx.memuat);
      try {
        const daftar = await koleksiDari(akun);
        $('[data-jumlah]').textContent = `${new Intl.NumberFormat(en ? 'en-US' : 'id-ID').format(daftar.length)} ${tx.dimiliki}`;
        pesan(daftar.length ? '' : tx.kosong);
        $('[data-koleksi]').innerHTML = daftar.map((k) => `<a class="karya" href="${pre}/nft/${k.nomor}/lihat"><img src="/gambar/${k.nomor}.svg" alt="" loading="lazy" width="300" height="300"><span>${esc((en ? k.judul_en : k.judul) || k.judul_en || `No. ${k.nomor}`)}</span></a>`).join('');
      } catch (e) { pesan(e?.message || String(e)); }
    }
    // owner of every painted work of this site in one Multicall3 call per thousand works, read from the visitor's browser
    const kata = (v) => BigInt(v).toString(16).padStart(64, '0');
    const panggil = (k, nomor) => {
      const alamat = k.slice(2).toLowerCase().padStart(64, '0'); let kepala = ''; let badan = '';
      nomor.forEach((x, i) => { kepala += kata(nomor.length * 32 + i * 160); badan += alamat + kata(64) + kata(36) + (`6352211e${kata(x)}`).padEnd(128, '0'); });
      return `0xbce38bd7${kata(0)}${kata(64)}${kata(nomor.length)}${kepala}${badan}`;
    };
    const baca = (hex, banyak) => {
      const h = hex.slice(2); const w = (i) => h.slice(i * 2, i * 2 + 64); const awal = parseInt(w(0), 16); const n = parseInt(w(awal), 16); const out = [];
      for (let i = 0; i < Math.min(n, banyak); i++) {
        const t = awal + 32 + parseInt(w(awal + 32 + i * 32), 16); const b = t + parseInt(w(t + 32), 16);
        out.push(parseInt(w(t), 16) === 1 && parseInt(w(b), 16) >= 32 ? `0x${w(b + 32).slice(24)}` : null);
      }
      return out;
    };
    async function koleksiDari(akun) {
      const s = await situs();
      if (!s.kontrak) return [];
      const kat = await (await fetch('/api/katalog')).json();
      const semua = [...Object.values(kat.aula || {}).flat(), ...(kat.mahakarya || [])];
      const milik = [];
      for (let i = 0; i < semua.length; i += 1000) {
        const potong = semua.slice(i, i + 1000);
        const r = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: '0xcA11bde05977b3631167028862bE2a173976CA11', data: panggil(s.kontrak, potong) }, 'latest'] }) });
        const j = await r.json();
        if (!j.result) throw new Error(T('Jaringan Base sedang sibuk, coba lagi sebentar.', 'The Base network is busy, please try again shortly.'));
        baca(j.result, potong.length).forEach((p, k) => { if (p === akun) milik.push(potong[k]); });
      }
      const hasil = [];
      for (const n of milik.sort((a, b) => a - b).slice(0, 200)) {
        let nama = null; try { nama = (await (await fetch(`/nft/${n}`)).json()).name; } catch { /* keep the number */ }
        hasil.push({ nomor: n, judul: nama, judul_en: nama });
      }
      return hasil;
    }
    const simpan = sessionStorage.getItem('th-member');
    if (simpan) tampil(simpan, true);
    $('[data-masuk]').addEventListener('click', async () => {
      try { const { akun } = await dompet(); sessionStorage.setItem('th-member', akun.toLowerCase()); tampil(akun.toLowerCase(), true); }
      catch (e) { pesan(e?.code === 4001 ? T('Dibatalkan.', 'Cancelled.') : e?.message || String(e)); }
    });
    $('[data-alamat]').addEventListener('submit', (e) => { e.preventDefault(); const a = new FormData(e.target).get('a').trim().toLowerCase(); if (/^0x[0-9a-f]{40}$/.test(a)) tampil(a, false); });
    $('[data-keluar]').addEventListener('click', () => { sessionStorage.removeItem('th-member'); $('[data-akun]').hidden = true; $('[data-koleksi]').innerHTML = ''; pesan(''); });
  }
  const nav = document.querySelector('.nav-member');
  if (nav && sessionStorage.getItem('th-member')) nav.classList.add('masuk');

  // a painting opens large on a dark wall, closes with a click or Escape
  const lukisanBesar = document.querySelector('.rinci > img');
  if (lukisanBesar) {
    lukisanBesar.classList.add('bisa-perbesar');
    lukisanBesar.setAttribute('tabindex', '0');
    const buka = () => {
      const d = document.createElement('div');
      d.className = 'layar-penuh'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
      d.innerHTML = `<img src="${lukisanBesar.src}" alt="${esc2(lukisanBesar.alt)}"><button class="tutup" aria-label="${T('Tutup', 'Close')}">×</button>`;
      const tutup = () => { d.remove(); removeEventListener('keydown', kunci); lukisanBesar.focus(); };
      const kunci = (e) => { if (e.key === 'Escape') tutup(); };
      d.addEventListener('click', tutup); addEventListener('keydown', kunci);
      document.body.appendChild(d); d.querySelector('.tutup').focus();
    };
    const esc2 = (v) => String(v ?? '').replace(/"/g, '&quot;');
    lukisanBesar.addEventListener('click', buka);
    lukisanBesar.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buka(); } });
  }

  // cards lean gently toward the pointer, like a framed work catching the light (not for reduced motion or touch)
  if (!tenang && matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', (e) => {
      const k = e.target.closest?.('.karya, .kartu');
      document.querySelectorAll('.condong').forEach((x) => { if (x !== k) { x.classList.remove('condong'); x.style.transform = ''; } });
      if (!k) return;
      const r = k.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5;
      k.classList.add('condong');
      k.style.transform = `perspective(700px) rotateY(${(x * 6).toFixed(2)}deg) rotateX(${(-y * 6).toFixed(2)}deg) translateY(-3px)`;
      k.style.setProperty('--cahaya-x', `${((x + 0.5) * 100).toFixed(0)}%`); k.style.setProperty('--cahaya-y', `${((y + 0.5) * 100).toFixed(0)}%`);
    }, { passive: true });
  }
})();
