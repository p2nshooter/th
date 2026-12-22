/* Wallet chooser for the th websites. Every wallet in this browser (EIP-6963, else window.ethereum) can be picked;
   with no wallet here, the page opens inside a wallet app (MetaMask, Coinbase/Base, Trust, OKX, Bitget, Phantom), or
   its link and QR code take it to any other wallet's browser. Nothing is stored and no key is ever asked for.
   window.thDompet.pilih(lang) → Promise<EIP-1193 provider>; rejects with code 4001 when the visitor closes it. */
(() => {
  const ada = [];
  addEventListener('eip6963:announceProvider', (e) => {
    const d = e.detail;
    if (d?.provider && !ada.some((w) => w.info?.uuid === d.info?.uuid)) ada.push(d);
  });
  dispatchEvent(new Event('eip6963:requestProvider'));

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ponsel = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  const tanpaSkema = (u) => u.replace(/^https?:\/\//, '');
  // opening this page inside each wallet's own browser (links from each wallet's developer documentation)
  const APLIKASI = [
    { n: 'MetaMask', rdns: 'io.metamask', w: '#f6851b', buka: (u) => `https://link.metamask.io/dapp/${tanpaSkema(u)}`, pasang: 'https://metamask.io/download/' },
    { n: 'Coinbase Wallet / Base', rdns: 'com.coinbase.wallet', w: '#0052ff', buka: (u) => `https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(u)}`, pasang: 'https://www.coinbase.com/wallet/downloads' },
    { n: 'Trust Wallet', rdns: 'com.trustwallet.app', w: '#0500ff', buka: (u) => `https://link.trustwallet.com/open_url?coin_id=60&url=${encodeURIComponent(u)}`, pasang: 'https://trustwallet.com/download' },
    { n: 'OKX Wallet', rdns: 'com.okex.wallet', w: '#111111', buka: (u) => `https://web3.okx.com/download?deeplink=${encodeURIComponent(`okx://wallet/dapp/url?dappUrl=${encodeURIComponent(u)}`)}`, pasang: 'https://web3.okx.com/download' },
    { n: 'Bitget Wallet', rdns: 'com.bitget.web3', w: '#00c3c3', buka: (u) => `https://bkcode.vip?action=dapp&url=${encodeURIComponent(u)}`, pasang: 'https://web3.bitget.com/wallet-download' },
    { n: 'Phantom', rdns: 'app.phantom', w: '#ab9ff2', buka: (u) => `https://phantom.com/ul/browse/${encodeURIComponent(u)}?ref=${encodeURIComponent(location.origin)}`, pasang: 'https://phantom.com/download' },
  ];

  function gaya() {
    if (document.getElementById('dompet-gaya')) return;
    const s = document.createElement('style');
    s.id = 'dompet-gaya';
    s.textContent = `.dompet-latar{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;z-index:9999;padding:12px}
@media(min-width:640px){.dompet-latar{align-items:center}}
.dompet-kotak{background:#fff;color:#111;border-radius:16px;max-width:420px;width:100%;max-height:88vh;overflow:auto;padding:18px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.3)}
.dompet-kotak h2{font-size:17px;margin:0 0 4px}.dompet-kotak h3{font-size:13px;margin:14px 0 6px;color:#555;font-weight:600;text-transform:uppercase;letter-spacing:.03em}
.dompet-kotak p{margin:4px 0;color:#444;font-size:13px}
.dompet-daftar{display:grid;gap:6px}
.dompet-item{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:12px;background:#fafafa;color:#111;font:inherit;text-decoration:none;cursor:pointer;text-align:left}
.dompet-item:hover,.dompet-item:focus{border-color:#888;background:#f0f0f0}
.dompet-item img,.dompet-item i{width:28px;height:28px;border-radius:8px;flex:none;display:inline-flex;align-items:center;justify-content:center;font-style:normal;color:#fff;font-weight:700}
.dompet-item b{flex:1;font-weight:600}.dompet-item small{color:#666;font-size:12px}
.dompet-qr{display:flex;justify-content:center;margin:8px 0}.dompet-qr svg{width:180px;height:180px}
.dompet-tutup{float:right;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#666}
.dompet-salin{margin-top:6px}`;
    document.head.appendChild(s);
  }

  let qrMuat = null;
  function muatQr() {
    if (window.__qr) return Promise.resolve(window.__qr);
    if (!qrMuat) {
      qrMuat = new Promise((ok, gagal) => {
        const s = document.createElement('script');
        s.src = '/qr.js';
        s.onload = () => ok(window.__qr);
        s.onerror = gagal;
        document.head.appendChild(s);
      });
    }
    return qrMuat;
  }

  const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
  function daftarTerpasang() {
    if (ada.length) return ada.map((d) => ({ nama: d.info?.name || 'Wallet', ikon: d.info?.icon, rdns: d.info?.rdns, provider: d.provider }));
    if (window.ethereum) return [{ nama: null, provider: window.ethereum }];
    return [];
  }

  async function pilih(lang) {
    const en = (lang || document.documentElement.lang || '').startsWith('en');
    const T = (id, e) => (en ? e : id);
    if (!ada.length) { dispatchEvent(new Event('eip6963:requestProvider')); await tunggu(250); }
    const terpasang = daftarTerpasang();
    if (terpasang.length === 1) return terpasang[0].provider;
    gaya();
    const hal = location.href.split('#')[0];
    const dikenal = new Set(terpasang.map((x) => x.rdns).filter(Boolean));
    const hp = ponsel();
    return new Promise((ok, tolak) => {
      const latar = document.createElement('div');
      latar.className = 'dompet-latar';
      const huruf = (a) => `<i style="background:${a.w}">${esc(a.n[0])}</i>`;
      const bagianAda = terpasang.length
        ? `<h3>${T('Terpasang di perangkat ini', 'In this browser')}</h3><div class="dompet-daftar">${terpasang.map((x, i) => `<button type="button" class="dompet-item" data-i="${i}">${x.ikon ? `<img alt="" src="${esc(x.ikon)}">` : '<i style="background:#444">◈</i>'}<b>${esc(x.nama || T('Dompet di peramban ini', 'This browser’s wallet'))}</b><small>${T('Pakai', 'Use')}</small></button>`).join('')}</div>`
        : '';
      const sisa = APLIKASI.filter((a) => !dikenal.has(a.rdns));
      const bagianApp = `<h3>${hp ? T('Buka di aplikasi dompet', 'Open in a wallet app') : T('Pasang dompet', 'Get a wallet')}</h3><div class="dompet-daftar">${sisa.map((a) => `<a class="dompet-item" rel="noopener" href="${esc(hp ? a.buka(hal) : a.pasang)}" ${hp ? '' : 'target="_blank"'}>${huruf(a)}<b>${esc(a.n)}</b><small>${hp ? T('Buka', 'Open') : T('Unduh', 'Download')}</small></a>`).join('')}</div>`;
      const bagianLain = `<h3>${T('Dompet lain', 'Any other wallet')}</h3><p>${hp
        ? T('Rainbow, Zerion, Rabby, Uniswap Wallet dan lainnya: salin tautan ini, lalu tempel di peramban dalam aplikasi dompet Anda.', 'Rainbow, Zerion, Rabby, Uniswap Wallet and others: copy this link and paste it into your wallet app’s browser.')
        : T('Pindai dengan pemindai di aplikasi dompet ponsel Anda, atau salin tautan lalu buka di peramban dompet Anda.', 'Scan with the scanner in your phone’s wallet app, or copy the link and open it in your wallet’s browser.')}</p>${hp ? '' : '<div class="dompet-qr" aria-hidden="true"></div>'}<button type="button" class="dompet-item dompet-salin"><i style="background:#444">⧉</i><b>${T('Salin tautan halaman ini', 'Copy this page’s link')}</b><small></small></button>`;
      latar.innerHTML = `<div class="dompet-kotak" role="dialog" aria-modal="true" aria-label="${T('Pilih dompet', 'Choose a wallet')}"><button type="button" class="dompet-tutup" aria-label="${T('Tutup', 'Close')}">×</button><h2>${T('Pilih dompet', 'Choose a wallet')}</h2><p>${T('Pembayaran di jaringan Base dengan ETH atau USDC.', 'Payment on the Base network in ETH or USDC.')}</p>${bagianAda}${bagianApp}${bagianLain}</div>`;
      const tutup = (hasil) => { latar.remove(); removeEventListener('keydown', esc_); if (hasil) ok(hasil); else tolak(Object.assign(new Error(T('Dibatalkan.', 'Cancelled.')), { code: 4001 })); };
      const esc_ = (e) => { if (e.key === 'Escape') tutup(null); };
      addEventListener('keydown', esc_);
      latar.addEventListener('click', (e) => { if (e.target === latar) tutup(null); });
      latar.querySelector('.dompet-tutup').onclick = () => tutup(null);
      latar.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => tutup(terpasang[Number(b.dataset.i)].provider); });
      const salin = latar.querySelector('.dompet-salin');
      salin.onclick = async () => {
        let jadi = false;
        try { await navigator.clipboard.writeText(hal); jadi = true; } catch { /* older browsers */ }
        if (!jadi) { const t = document.createElement('textarea'); t.value = hal; document.body.appendChild(t); t.select(); try { jadi = document.execCommand('copy'); } catch { jadi = false; } t.remove(); }
        salin.querySelector('small').textContent = jadi ? T('Tersalin', 'Copied') : hal;
      };
      document.body.appendChild(latar);
      latar.querySelector('.dompet-item, .dompet-tutup')?.focus();
      const kotakQr = latar.querySelector('.dompet-qr');
      if (kotakQr) muatQr().then((q) => { const k = q.qrcode(0, 'M'); k.addData(hal); k.make(); kotakQr.innerHTML = k.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }).catch(() => kotakQr.remove());
    });
  }

  window.thDompet = { pilih, tautan: (u) => APLIKASI.map((a) => ({ n: a.n, buka: a.buka(u), pasang: a.pasang })) };
})();
