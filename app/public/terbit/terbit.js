/* One-press deploy and activation of the th contracts, from the owner's own wallet (EIP-1193). Sends nothing by itself:
   every transaction is proposed to the wallet, which shows it before the owner approves. */
(() => {
  const RPC = 'https://mainnet.base.org';
  const BASE = '0x2105';
  const $ = (id) => document.getElementById(id);
  const pad = (h) => h.replace(/^0x/, '').toLowerCase().padStart(64, '0');
  const sel = { OWNER: '0x117803e3', MUSEUM: '0x422fdbea', BUYBACK: '0xcf1cdecd', galeri: '0xa0535b6c', isApprovedForAll: '0xe985e9c5', allowance: '0xdd62ed3e', daftarGaleri: '0xf5ce55e5', setApprovalForAll: '0xa22cb465', approve: '0x095ea7b3' };
  const MAKS = 'f'.repeat(64);
  let R = null;
  let akun = null;
  let eth = null;
  let peran = {};

  async function baca(calls) {
    const r = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(calls.map((c, i) => ({ jsonrpc: '2.0', id: i, method: c.method ?? 'eth_call', params: c.params ?? [{ to: c.to, data: c.data }, 'latest'] }))) });
    const j = await r.json();
    const m = new Map(j.map((x) => [x.id, x]));
    return calls.map((_, i) => m.get(i)?.result ?? null);
  }
  const alamat = (hex) => (hex && hex.length >= 66 ? `0x${hex.slice(-40)}`.toLowerCase() : null);
  const pendek = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;
  const ethStr = (wei) => `${(Number(wei) / 1e18).toFixed(7)} ETH`;

  async function hargaGas() {
    const [g] = await baca([{ method: 'eth_gasPrice', params: [] }]);
    return (BigInt(g) * 13n) / 10n; // 30 % margin
  }
  async function perkiraan(tx) {
    const [g] = await baca([{ method: 'eth_estimateGas', params: [tx] }]);
    if (!g) return null;
    return BigInt(g);
  }
  async function kirim(tx) {
    const h = await eth.request({ method: 'eth_sendTransaction', params: [{ from: akun, ...tx }] });
    for (let i = 0; i < 120; i++) {
      const r = await eth.request({ method: 'eth_getTransactionReceipt', params: [h] });
      if (r) { if (r.status !== '0x1') throw new Error('Transaksi gagal di jaringan.'); return r; }
      await new Promise((t) => setTimeout(t, 2000));
    }
    throw new Error('Transaksi belum terkonfirmasi. Periksa dompet Anda.');
  }
  /** several calls in one approval when the wallet supports it (EIP-5792), otherwise one after another */
  async function kirimBanyak(calls, tulis) {
    try {
      const cap = await eth.request({ method: 'wallet_getCapabilities', params: [akun, [BASE]] });
      const c = cap?.[BASE] ?? cap?.['0x2105'];
      if (c?.atomic?.status === 'supported' || c?.atomic?.status === 'ready' || c?.atomicBatch?.supported) {
        tulis('Setujui semua sekaligus di dompet Anda…');
        const id = await eth.request({ method: 'wallet_sendCalls', params: [{ version: '2.0.0', chainId: BASE, from: akun, atomicRequired: true, calls: calls.map((x) => ({ to: x.to, data: x.data, value: '0x0' })) }] });
        const kode = typeof id === 'string' ? id : id?.id;
        for (let i = 0; i < 120; i++) {
          const s = await eth.request({ method: 'wallet_getCallsStatus', params: [kode] });
          if (s?.status === 200 || s?.status === 'CONFIRMED') return;
          if (typeof s?.status === 'number' && s.status >= 400) throw new Error('Transaksi gabungan gagal.');
          await new Promise((t) => setTimeout(t, 2000));
        }
        throw new Error('Transaksi gabungan belum terkonfirmasi.');
      }
    } catch (e) {
      if (e?.code === 4001) throw e;
    }
    let n = 0;
    for (const x of calls) {
      n += 1;
      tulis(`Setujui transaksi ${n} dari ${calls.length} di dompet Anda…`);
      await kirim(x);
    }
  }

  async function muat() {
    R = await (await fetch('/terbit/rencana.json')).json();
    $('daftar-th').innerHTML = R.th.map((s) => `<li>${s.domain} — ${s.nama} <code>${pendek(s.alamat)}</code></li>`).join('');
    const [o, m, b] = await baca([{ to: R.kas, data: sel.OWNER }, { to: R.kas, data: sel.MUSEUM }, { to: R.kas, data: sel.BUYBACK }]);
    peran = { OWNER: alamat(o), MUSEUM: alamat(m), BUYBACK: alamat(b) };
    await segarkan();
  }

  async function segarkan() {
    const harga = await hargaGas();
    // 1. deployment
    const [kode] = await baca([{ method: 'eth_getCode', params: [R.penerbit, 'latest'] }]);
    const sudah = kode && kode !== '0x';
    if (sudah) {
      $('biaya-1').innerHTML = '<span class="ok">Sudah terbit. Kesembilan kontrak aktif di Base.</span>';
      $('tombol-1').disabled = true;
    } else {
      const g = await perkiraan({ from: akun ?? '0x0000000000000000000000000000000000000001', to: R.proxy, data: R.data });
      $('biaya-1').textContent = g ? `Perkiraan: ${g.toLocaleString('id-ID')} gas, sekitar ${ethStr(g * harga)} (sudah dengan cadangan 30 %).` : 'Perkiraan gas belum bisa dibaca.';
      $('tombol-1').disabled = !akun || !g;
    }
    // 2–4 depend on the connected wallet's role
    const semua = [...(sudah ? R.th.map((s) => ({ nama: s.domain, alamat: s.alamat })) : []), ...R.axto];
    const cek = await baca([
      ...semua.map((g) => ({ to: R.kas, data: `${sel.galeri}${pad(g.alamat)}` })),
      ...semua.map((g) => ({ to: g.alamat, data: `${sel.isApprovedForAll}${pad(peran.MUSEUM ?? '0x0')}${pad(R.kas)}` })),
      { to: R.usdc, data: `${sel.allowance}${pad(peran.BUYBACK ?? '0x0')}${pad(R.kas)}` },
      { to: R.weth, data: `${sel.allowance}${pad(peran.BUYBACK ?? '0x0')}${pad(R.kas)}` },
    ]);
    const n = semua.length;
    const belumDaftar = semua.filter((_, i) => !cek[i] || BigInt(cek[i]) === 0n);
    const belumSetuju = semua.filter((_, i) => !cek[n + i] || BigInt(cek[n + i]) === 0n);
    const izin = [['USDC', R.usdc, cek[2 * n]], ['WETH', R.weth, cek[2 * n + 1]]].filter(([, , v]) => !v || BigInt(v) === 0n);
    const saya = (r) => akun && peran[r] && akun.toLowerCase() === peran[r];
    tampil(2, 'OWNER', belumDaftar.map((g) => ({ to: R.kas, data: `${sel.daftarGaleri}${pad(g.alamat)}`, nama: g.nama })), saya('OWNER'), harga, 'Semua galeri sudah terdaftar.');
    tampil(3, 'MUSEUM', belumSetuju.map((g) => ({ to: g.alamat, data: `${sel.setApprovalForAll}${pad(R.kas)}${pad('0x1')}`, nama: g.nama })), saya('MUSEUM'), harga, 'Museum sudah menyetujui Kas di semua galeri.');
    tampil(4, 'BUYBACK', izin.map(([nama, to]) => ({ to, data: `${sel.approve}${pad(R.kas)}${MAKS}`, nama })), saya('BUYBACK'), harga, 'Izin USDC dan WETH sudah ada.');
  }

  const rencanaLangkah = {};
  async function tampil(k, nama, calls, boleh, harga, selesai) {
    rencanaLangkah[k] = calls;
    const el = $(`biaya-${k}`);
    if (!calls.length) { el.innerHTML = `<span class="ok">${selesai}</span>`; $(`tombol-${k}`).disabled = true; return; }
    let gas = 0n;
    for (const c of calls) gas += (await perkiraan({ from: peran[nama] ?? akun, to: c.to, data: c.data })) ?? 60_000n;
    el.textContent = `${calls.length} langkah (${calls.map((c) => c.nama).join(', ')}): sekitar ${gas.toLocaleString('id-ID')} gas, ${ethStr(gas * harga)}.${boleh ? '' : ` Sambungkan dompet ${nama} Kas (${peran[nama] ? pendek(peran[nama]) : '—'}) untuk langkah ini.`}`;
    $(`tombol-${k}`).disabled = !boleh;
  }

  async function sambung() {
    eth = window.ethereum;
    if (!eth) { $('akun').innerHTML = '<span class="galat">Dompet tidak ditemukan. Buka halaman ini di browser aplikasi dompet Anda.</span>'; return; }
    [akun] = await eth.request({ method: 'eth_requestAccounts' });
    const chain = await eth.request({ method: 'eth_chainId' });
    if (chain !== BASE) {
      try { await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: BASE }] }); } catch (e) {
        if (e?.code === 4902) await eth.request({ method: 'wallet_addEthereumChain', params: [{ chainId: BASE, chainName: 'Base', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: [RPC], blockExplorerUrls: ['https://basescan.org'] }] });
        else throw e;
      }
    }
    const [saldo] = await baca([{ method: 'eth_getBalance', params: [akun, 'latest'] }]);
    const r = Object.entries(peran).filter(([, a]) => a === akun.toLowerCase()).map(([n]) => n);
    $('akun').innerHTML = `Tersambung: <code>${pendek(akun)}</code> · saldo ${ethStr(BigInt(saldo ?? '0x0'))}${r.length ? ` · peran di Kas: <b>${r.join(', ')}</b>` : ''}`;
    $('sambung').textContent = 'Tersambung';
    await segarkan();
  }

  function aksi(k, kerja) {
    $(`tombol-${k}`).addEventListener('click', async () => {
      const tulis = (t) => { $(`pesan-${k}`).textContent = t; };
      $(`tombol-${k}`).disabled = true;
      try { await kerja(tulis); tulis('Selesai.'); } catch (e) { tulis(e?.message || String(e)); }
      await segarkan().catch(() => {});
    });
  }
  aksi(1, async (tulis) => {
    tulis('Setujui satu transaksi di dompet Anda…');
    await kirim({ to: R.proxy, data: R.data });
  });
  aksi(2, (tulis) => kirimBanyak(rencanaLangkah[2], tulis));
  aksi(3, (tulis) => kirimBanyak(rencanaLangkah[3], tulis));
  aksi(4, (tulis) => kirimBanyak(rencanaLangkah[4], tulis));
  $('sambung').addEventListener('click', () => sambung().catch((e) => { $('akun').textContent = e?.message || String(e); }));
  muat().catch((e) => { $('biaya-1').textContent = `Gagal memuat: ${e?.message || e}`; });
})();
