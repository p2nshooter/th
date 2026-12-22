/** HTML of the nine th websites: one world each (palette, typeface, names), Indonesian at / and English at /en/. */
import { KELAS, PER_KELAS, formatUsd, hargaUsdc, judul, letak, namaTempat, nomorAula, nomorMahakarya } from './inti.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const TEKS = {
  id: {
    galeri: 'Galeri', aula: 'Aula', kelas: 'Kelas', harga: 'Harga perdana', beli: 'Beli', bayarEth: 'Bayar dengan ETH', bayarUsdc: 'Bayar dengan USDC',
    mahakarya: 'Galeri Masterpiece', lihatSemua: 'Lihat aula', masukAula: 'Masuk', karya: 'karya', tersedia: 'Tersedia', terjual: 'Terjual',
    pemilik: 'Pemilik', jaringan: 'Jaringan Base', buyback: 'Program buyback', buybackTeks: 'Setiap NFT yang memenuhi syarat dapat diajukan untuk dibeli kembali sebesar 50% harga perdana (diterima bersih 46,5%), sampai pemegang ketiga, melalui rebuy.my.id. Ini bukan janji keuntungan investasi.',
    belumBuka: 'Penjualan dibuka setelah kontrak situs ini aktif di jaringan Base.', sambung: 'Sambungkan dompet', harap: 'Harga tetap dalam USD. Pembayaran ETH dihitung dari harga ETH/USD saat ini dan berlaku 10 menit.',
    kembali: 'Kembali', nomor: 'Nomor', bahasa: 'English', kelasKarya: 'karya per kelas', semuaKelas: 'Sepuluh kelas harga, masing-masing satu juta karya.',
    pilihan: 'Pilihan karya hari ini', halaman: 'Karya lain',
  },
  en: {
    galeri: 'Gallery', aula: 'Hall', kelas: 'Class', harga: 'First price', beli: 'Buy', bayarEth: 'Pay with ETH', bayarUsdc: 'Pay with USDC',
    mahakarya: 'Masterpiece Gallery', lihatSemua: 'View halls', masukAula: 'Enter', karya: 'works', tersedia: 'Available', terjual: 'Sold',
    pemilik: 'Owner', jaringan: 'Base network', buyback: 'Buyback programme', buybackTeks: 'Every eligible NFT can be offered for buyback at 50% of its first price (46.5% received net), up to the third holder, through rebuy.my.id. This is not a promise of investment profit.',
    belumBuka: 'Sales open once this website’s contract is live on Base.', sambung: 'Connect wallet', harap: 'Prices are fixed in USD. ETH payments use the current ETH/USD price and stay valid for 10 minutes.',
    kembali: 'Back', nomor: 'Number', bahasa: 'Indonesia', kelasKarya: 'works per class', semuaKelas: 'Ten price classes, one million works each.',
    pilihan: 'Today’s selection', halaman: 'More works',
  },
};

const romawi = (i) => KELAS[i].kode;

function kerangka(s, lang, jalur, judulHalaman, isi, data = {}) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const lain = lang === 'en' ? jalur : `/en${jalur}`;
  const ganti = lang === 'en' ? (jalur || '/') : lain;
  const p = s.palet;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(judulHalaman)} — ${esc(s.brand)}</title><meta name="description" content="${esc(s.tagline)}">
<link rel="icon" href="/lambang.svg"><link rel="stylesheet" href="/th.css">
<link rel="alternate" hreflang="id" href="https://${s.domain}${jalur || '/'}"><link rel="alternate" hreflang="en" href="https://${s.domain}/en${jalur}">
<style>:root{--utama:${p.utama};--gelap:${p.gelap};--aksen:${p.aksen};--terang:${p.terang};--huruf:${p.huruf}}</style></head>
<body><header class="kepala"><a class="merek" href="${pre}/"><img src="/lambang.svg" alt="" width="36" height="36"><span>${esc(s.brand)}</span></a>
<nav><a href="${pre}/#galeri">${t.galeri}</a><a href="${pre}/mahakarya">${t.mahakarya}</a><a href="https://rebuy.my.id/">Rebuy</a><a href="${esc(ganti)}" hreflang="${lang === 'en' ? 'id' : 'en'}">${t.bahasa}</a></nav></header>
<main>${isi}</main>
<footer class="kaki"><p>${esc(s.brand)} · ${esc(s.tagline)} · ${t.jaringan}</p></footer>
<script id="th-data" type="application/json">${JSON.stringify({ lang, ...data }).replace(/</g, '\\u003c')}</script><script src="/th.js" defer></script></body></html>`;
}

export function beranda(s, lang, alamat) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const galeri = s.galeri.map((g, i) => `<a class="kartu" href="${pre}/galeri/${i + 1}"><img loading="lazy" src="/gambar/${nomorAula(i * 10, 0)}.svg" alt=""><h3>${esc(g.nama)}</h3><p>${esc(g.tema)}</p><span class="kecil">10 ${t.aula} · ${t.lihatSemua}</span></a>`).join('');
  return kerangka(s, lang, '', s.brand, `<section class="pahlawan"><h1>${esc(s.brand)}</h1><p class="tagline">${esc(s.tagline)}</p><p>${esc(lang === 'id' ? s.identitas : s.tagline)}</p></section>
<section id="galeri"><h2>${t.galeri}</h2><div class="kisi">${galeri}</div></section>
<section><h2>${esc(s.mahakarya)}</h2><a class="kartu lebar" href="${pre}/mahakarya"><img loading="lazy" src="/gambar/${nomorMahakarya(1)}.svg" alt=""><div><h3>${t.mahakarya}</h3><p>100 ${t.karya} · ${formatUsd(hargaUsdc(nomorMahakarya(1)))} – ${formatUsd(hargaUsdc(nomorMahakarya(100)))}</p></div></a></section>
<section class="catatan"><h2>${t.buyback}</h2><p>${t.buybackTeks}</p>${alamat ? '' : `<p class="kecil">${t.belumBuka}</p>`}</section>`);
}

export function halamanGaleri(s, lang, g) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const gal = s.galeri[g - 1];
  const aula = Array.from({ length: 10 }, (_, a) => {
    const indeks = (g - 1) * 10 + a;
    const nama = namaTempat(s, letak(nomorAula(indeks, 0))).aula;
    return `<a class="kartu" href="${pre}/aula/${indeks}"><img loading="lazy" src="/gambar/${nomorAula(indeks, 1)}.svg" alt=""><h3>${esc(nama)}</h3><p class="kecil">10.000.000 ${t.karya}</p></a>`;
  }).join('');
  return kerangka(s, lang, `/galeri/${g}`, gal.nama, `<p><a href="${pre}/">← ${t.kembali}</a></p><h1>${esc(gal.nama)}</h1><p class="tagline">${esc(gal.tema)}</p><div class="kisi">${aula}</div>`);
}

/** a hall: its ten price classes and a daily selection of works per class; status comes from the chain in the browser */
export function halamanAula(s, lang, indeks, hari) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const nama = namaTempat(s, letak(nomorAula(indeks, 0)));
  const nomor = [];
  const kelas = KELAS.map((k, i) => {
    // the same twelve numbers for everyone on a given day, different every day and every hall
    const awal = ((hari * 7919 + indeks * 104729 + i * 1299709) % (PER_KELAS - 12)) >>> 0;
    const daftar = Array.from({ length: 12 }, (_, j) => nomorAula(indeks, i * PER_KELAS + awal + j * 37));
    nomor.push(...daftar);
    const kartu = daftar.map((n) => `<a class="karya" href="${pre}/nft/${n}/lihat" data-nomor="${n}"><img loading="lazy" src="/gambar/${n}.svg" alt=""><span>${t.nomor} ${String(letak(n).urut + 1).padStart(7, '0')}</span><span class="status"></span></a>`).join('');
    return `<section class="kelas"><h2>${t.kelas} ${romawi(i)} · ${formatUsd(BigInt(k.usd) * 1_000_000n)}</h2><p class="kecil">1.000.000 ${t.kelasKarya}</p><div class="kisi kecil-kisi">${kartu}</div></section>`;
  }).join('');
  return kerangka(s, lang, `/aula/${indeks}`, nama.aula, `<p><a href="${pre}/galeri/${Math.floor(indeks / 10) + 1}">← ${esc(nama.galeri)}</a></p><h1>${esc(nama.aula)}</h1><p class="tagline">${esc(nama.tema)}</p><p>${t.semuaKelas}</p><h2>${t.pilihan}</h2>${kelas}`, { nomor });
}

export function halamanMahakarya(s, lang) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const nomor = Array.from({ length: 100 }, (_, i) => nomorMahakarya(i + 1));
  const kartu = nomor.map((n, i) => `<a class="karya" href="${pre}/nft/${n}/lihat" data-nomor="${n}"><img loading="lazy" src="/gambar/${n}.svg" alt=""><span>No. ${String(i + 1).padStart(3, '0')} · ${formatUsd(hargaUsdc(n))}</span><span class="status"></span></a>`).join('');
  return kerangka(s, lang, '/mahakarya', s.mahakarya, `<p><a href="${pre}/">← ${t.kembali}</a></p><h1>${esc(s.mahakarya)}</h1><p class="tagline">${t.mahakarya} · 100 ${t.karya}</p><div class="kisi kecil-kisi">${kartu}</div>`, { nomor });
}

export function halamanNft(s, lang, n, alamat) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const l = letak(n);
  const tempat = namaTempat(s, l);
  const kembali = l.mahakarya ? `${pre}/mahakarya` : `${pre}/aula/${l.indeks}`;
  const rincian = l.mahakarya ? `<dt>${t.galeri}</dt><dd>${esc(s.mahakarya)}</dd>`
    : `<dt>${t.galeri}</dt><dd>${esc(tempat.galeri)}</dd><dt>${t.aula}</dt><dd>${esc(tempat.aula)}</dd><dt>${t.kelas}</dt><dd>${romawi(l.kelas)}</dd>`;
  const tombol = alamat
    ? `<div class="beli" data-nomor="${n}"><button class="tombol" data-mata="usdc">${t.bayarUsdc}</button><button class="tombol kedua" data-mata="eth">${t.bayarEth}</button><p class="kecil">${t.harap}</p><p class="pesan" role="status"></p></div>`
    : `<p class="kecil">${t.belumBuka}</p>`;
  return kerangka(s, lang, `/nft/${n}/lihat`, judul(s, n), `<p><a href="${kembali}">← ${t.kembali}</a></p><div class="rinci"><img src="/gambar/${n}.svg" alt="${esc(judul(s, n))}" width="600" height="600">
<div><h1>${esc(judul(s, n))}</h1><dl>${rincian}<dt>${t.nomor}</dt><dd>${n}</dd><dt>${t.harga}</dt><dd class="harga">${formatUsd(hargaUsdc(n))}</dd><dt>${t.pemilik}</dt><dd class="pemilik" data-nomor="${n}">—</dd></dl>${tombol}</div></div>
<section class="catatan"><h2>${t.buyback}</h2><p>${t.buybackTeks}</p></section>`, { nomor: [n], kontrak: alamat, kas: null });
}

export function lambang(s) {
  const p = s.palet;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${p.gelap}"/><circle cx="32" cy="32" r="20" fill="none" stroke="${p.utama}" stroke-width="4"/><text x="32" y="40" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="${p.utama}">${esc(s.brand[0])}</text></svg>`;
}
