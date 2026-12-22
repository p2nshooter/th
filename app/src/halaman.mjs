/** HTML of the nine th websites: one world each (palette, typeface, names), Indonesian at / and English at /en/. */
import { formatUsd, hargaUsdc, judul, letak, namaTempat, nomorAula, nomorMahakarya, terlukis } from './inti.mjs';

/** a tile's picture: the number's own painting, or a quiet "being painted" panel */
export function lukisan(s, n, kat, lang = 'id') {
  return terlukis(kat, n)
    ? `<span class="lukis"><img loading="lazy" src="/karya/${s.domain}/${n}-k.webp" alt=""></span>`
    : `<span class="lukis kosong"><em>${lang === 'en' ? 'Being painted' : 'Sedang dilukis'}</em></span>`;
}
/** painted numbers of a hall (oldest first) */
const diAula = (kat, indeks) => (kat?.aula?.[String(indeks)] ?? []).slice();
const pertamaDiGaleri = (kat, g) => { for (let a = 0; a < 10; a++) { const l = diAula(kat, g * 10 + a); if (l.length) return l[0]; } return null; };

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const TEKS = {
  id: {
    galeri: 'Galeri', aula: 'Aula', harga: 'Harga', beli: 'Beli', bayarEth: 'Bayar dengan ETH', bayarUsdc: 'Bayar dengan USDC',
    mahakarya: 'Galeri Masterpiece', lihatSemua: 'Lihat aula', masukAula: 'Masuk', karya: 'karya', tersedia: 'Tersedia', terjual: 'Terjual',
    pemilik: 'Pemilik', jaringan: 'Jaringan Base', semuaHarga: 'Setiap karya $10, dibayar dengan USDC atau ETH di jaringan Base. Karya yang sudah dimiliki ditandai Terjual.',
    belumBuka: 'Penjualan dibuka setelah kontrak situs ini aktif di jaringan Base.', sambung: 'Sambungkan dompet', harap: 'Harga tetap $10. Pembayaran ETH memakai harga ETH/USD Chainlink saat transaksi; kelebihan langsung dikembalikan ke dompet Anda.',
    kembali: 'Kembali', nomor: 'Nomor', bahasa: 'English', sifat: 'Sifat', sGaleri: 'Galeri', sSlot: 'Slot', sGaya: 'Gaya', sPalet: 'Palet', sSuasana: 'Suasana', sEra: 'Era', sSubjek: 'Subjek', sOrientasi: 'Orientasi', persegi: 'Persegi', sEdisi: 'Edisi', sKreator: 'Kreator', sTahun: 'Tahun', jelajahi: 'Jelajahi galeri', sambut: 'Museum karya seni digital', diMuseum: 'karya di museum ini', diGaleri: 'karya di galeri ini', diAula: 'karya di aula ini', terbaru: 'Karya terbaru', seri: 'Seri',
    pilihan: 'Koleksi aula ini', halaman: 'Karya lain', tampil: 'karya sudah tampil', aulaKosong: 'Karya aula ini sedang dilukis dan tampil di sini begitu selesai.', ceritaJudul: 'Tentang karya ini',
    member: 'Portal Member', memberJudul: 'Koleksi Saya', memberAjak: 'Masuk dengan dompet Anda untuk melihat karya yang Anda miliki di museum ini. Tanpa kata sandi dan tanpa data pribadi: dompet Anda adalah kartu anggota.', masuk: 'Masuk dengan dompet', keluar: 'Keluar', atauAlamat: 'atau lihat koleksi sebuah alamat', lihat: 'Lihat', memuat: 'Membaca koleksi dari jaringan Base…', kosong: 'Belum ada karya museum ini di dompet tersebut.', anggota: 'Anggota', dimiliki: 'karya dimiliki', perbesar: 'Perbesar', tutup: 'Tutup',
  },
  en: {
    galeri: 'Gallery', aula: 'Hall', harga: 'Price', beli: 'Buy', bayarEth: 'Pay with ETH', bayarUsdc: 'Pay with USDC',
    mahakarya: 'Masterpiece Gallery', lihatSemua: 'View halls', masukAula: 'Enter', karya: 'works', tersedia: 'Available', terjual: 'Sold',
    pemilik: 'Owner', jaringan: 'Base network', semuaHarga: 'Every work is $10, paid in USDC or ETH on Base. Works that already have an owner are marked Sold out.',
    belumBuka: 'Sales open once this website’s contract is live on Base.', sambung: 'Connect wallet', harap: 'The price is fixed at $10. ETH payments use the Chainlink ETH/USD price at the moment of the transaction; any surplus goes straight back to your wallet.',
    kembali: 'Back', nomor: 'Number', bahasa: 'Indonesia', sifat: 'Traits', sGaleri: 'Gallery', sSlot: 'Slot', sGaya: 'Style', sPalet: 'Palette', sSuasana: 'Mood', sEra: 'Era', sSubjek: 'Subject', sOrientasi: 'Orientation', persegi: 'Square', sEdisi: 'Edition', sKreator: 'Creator', sTahun: 'Year', jelajahi: 'Explore the galleries', sambut: 'A museum of digital fine art', diMuseum: 'works in this museum', diGaleri: 'works in this gallery', diAula: 'works in this hall', terbaru: 'Latest works', seri: 'Serial',
    pilihan: 'The collection of this hall', halaman: 'More works', tampil: 'works on view', aulaKosong: 'The works of this hall are being painted and appear here as soon as they are finished.', ceritaJudul: 'About this work',
    member: 'Member Portal', memberJudul: 'My Collection', memberAjak: 'Sign in with your wallet to see the works you own in this museum. No password and no personal data: your wallet is your membership card.', masuk: 'Sign in with wallet', keluar: 'Sign out', atauAlamat: 'or view the collection of an address', lihat: 'View', memuat: 'Reading the collection from the Base network…', kosong: 'This wallet holds no works of this museum yet.', anggota: 'Member', dimiliki: 'works owned', perbesar: 'Enlarge', tutup: 'Close',
  },
};

/**
 * The look of each website (owner, 22 Dec 2026: a professional, animated home like axto.io, and no two of the nine
 * alike): hero layout, moving motif, card shape and typefaces differ per site.
 */
const RUPA = {
  '1th.my.id': { tata: 'tengah', motif: 'debu-emas', kartu: 'bingkai', font: 'Cormorant+Garamond:ital,wght@0,500;0,700;1,500' },
  '2th.my.id': { tata: 'kiri', motif: 'daun', kartu: 'bulat', font: 'Lora:ital,wght@0,500;0,700;1,500' },
  '3th.my.id': { tata: 'bawah', motif: 'sepia', kartu: 'lengkung', font: 'Cinzel:wght@500;700' },
  '4th.my.id': { tata: 'belah', motif: 'garis', kartu: 'tajam', font: 'Montserrat:wght@400;600;800' },
  '5th.my.id': { tata: 'bawah-tengah', motif: 'gelombang', kartu: 'bulat', font: 'Poppins:wght@400;600;800' },
  '6th.my.id': { tata: 'kiri', motif: 'cahaya', kartu: 'buku', font: 'Merriweather:ital,wght@0,400;0,700;1,400' },
  '7th.my.id': { tata: 'bingkai', motif: 'tenun', kartu: 'lengkung', font: 'Playfair+Display:ital,wght@0,500;0,700;1,500' },
  '8th.my.id': { tata: 'tengah', motif: 'bintang', kartu: 'kaca', font: 'Orbitron:wght@500;800&family=Exo+2:wght@400;600' },
  '9th.my.id': { tata: 'belah-kanan', motif: 'aurora', kartu: 'kaca', font: 'Raleway:ital,wght@0,400;0,700;1,400' },
};
const rupaDari = (s) => RUPA[s.domain] ?? RUPA['1th.my.id'];
/** the newest painted works across the halls, one hall at a time (newest is last in each list) */
function terbaruDari(kat, banyak) {
  const daftar = Object.values(kat?.aula ?? {}).map((l) => l.slice().reverse());
  const out = [];
  for (let i = 0; out.length < banyak && daftar.some((l) => l[i] !== undefined); i++) for (const l of daftar) if (l[i] !== undefined && out.length < banyak) out.push(l[i]);
  return out;
}

const angka = (n, lang) => Number(n).toLocaleString(lang === 'en' ? 'en-US' : 'id-ID');
/** how many painted works a gallery (0-based) holds: the sum of its ten halls */
const jumlahGaleri = (kat, g) => Array.from({ length: 10 }, (_, a) => diAula(kat, g * 10 + a).length).reduce((x, y) => x + y, 0);
/** every painted work of the site: halls and Masterpieces */
const jumlahSemua = (kat) => Array.from({ length: 10 }, (_, g) => jumlahGaleri(kat, g)).reduce((x, y) => x + y, 0) + (kat?.mahakarya ?? []).length;

function kerangka(s, lang, jalur, judulHalaman, isi, data = {}) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const lain = lang === 'en' ? jalur : `/en${jalur}`;
  const ganti = lang === 'en' ? (jalur || '/') : lain;
  const p = s.palet;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(judulHalaman)} — ${esc(s.brand)}</title><meta name="description" content="${esc(s.tagline)}">
<link rel="icon" href="/lambang.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${rupaDari(s).font}&display=swap"><link rel="stylesheet" href="/th.css">
<link rel="alternate" hreflang="id" href="https://${s.domain}${jalur || '/'}"><link rel="alternate" hreflang="en" href="https://${s.domain}/en${jalur}">
<style>:root{--utama:${p.utama};--gelap:${p.gelap};--aksen:${p.aksen};--terang:${p.terang};--huruf:${p.huruf}}</style></head>
<body data-tata="${rupaDari(s).tata}" data-motif="${rupaDari(s).motif}" data-kartu="${rupaDari(s).kartu}"><header class="kepala"><a class="merek" href="${pre}/"><img src="/lambang.svg" alt="" width="36" height="36"><span>${esc(s.brand)}</span></a>
<nav><a href="${pre}/#galeri">${t.galeri}</a><a href="${pre}/mahakarya">${t.mahakarya}</a><a class="nav-member" href="${pre}/member">${t.member}</a><a href="${esc(ganti)}" hreflang="${lang === 'en' ? 'id' : 'en'}">${t.bahasa}</a></nav></header>
<main>${isi}</main>
<footer class="kaki"><p>${esc(s.brand)} · ${esc(s.tagline)} · ${t.jaringan}</p></footer>
<script id="th-data" type="application/json">${JSON.stringify({ lang, ...data }).replace(/</g, '\\u003c')}</script><script src="/dompet.js" defer></script><script src="/th.js" defer></script></body></html>`;
}

export function beranda(s, lang, alamat, kat) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const total = jumlahSemua(kat);
  const sorot = terbaruDari(kat, 6);
  const slaid = sorot.length
    ? sorot.map((n, i) => `<img class="${i ? '' : 'aktif'}" src="/karya/${s.domain}/${n}.webp" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('')
    : '';
  const galeri = s.galeri.map((g, i) => `<a class="kartu" href="${pre}/galeri/${i + 1}" style="--urut:${i}">${lukisan(s, pertamaDiGaleri(kat, i) ?? nomorAula(i * 10, 0), kat, lang)}<h3>${esc(g.nama)}</h3><p>${esc(g.tema)}</p><span class="kecil">${angka(jumlahGaleri(kat, i), lang)} ${t.karya} · ${t.lihatSemua}</span></a>`).join('');
  const baru = terbaruDari(kat, 12);
  const pita = baru.length ? `<section class="pita-sec"><h2>${t.terbaru}</h2><div class="pita">${baru.map((n) => `<a class="karya" href="${pre}/nft/${n}/lihat" data-nomor="${n}">${lukisan(s, n, kat, lang)}<span class="status"></span></a>`).join('')}</div></section>` : '';
  return kerangka(s, lang, '', s.brand, `<section class="panggung"><div class="slaid" aria-hidden="true">${slaid}</div><div class="tirai" aria-hidden="true"></div><div class="motif" aria-hidden="true"></div>
<div class="isi-panggung"><p class="sambut">${t.sambut}</p><h1>${esc(s.brand)}</h1><p class="tagline">${esc(s.tagline)}</p><p class="identitas">${esc(lang === 'id' ? s.identitas : s.tagline)}</p>
<p class="jumlah"><strong data-hitung="${total}">${angka(total, lang)}</strong> ${t.diMuseum}</p>
<p class="aksi"><a class="tombol" href="#galeri">${t.jelajahi}</a><a class="tombol kedua" href="${pre}/mahakarya">${t.mahakarya}</a></p></div></section>
${pita}
<section id="galeri"><h2>${t.galeri}</h2><div class="kisi galeri-kisi">${galeri}</div></section>
<section><h2>${esc(s.mahakarya)}</h2><a class="kartu lebar" href="${pre}/mahakarya">${lukisan(s, (kat?.mahakarya ?? [])[0] ?? nomorMahakarya(1), kat, lang)}<div><h3>${t.mahakarya}</h3><p>${angka((kat?.mahakarya ?? []).length, lang)} ${t.karya} · ${formatUsd(hargaUsdc(nomorMahakarya(1)))}</p></div></a></section>
<section class="catatan"><p>${t.semuaHarga}</p>${alamat ? '' : `<p class="kecil">${t.belumBuka}</p>`}</section>`, { nomor: baru });
}

export function halamanGaleri(s, lang, g, kat) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const gal = s.galeri[g - 1];
  const aula = Array.from({ length: 10 }, (_, a) => {
    const indeks = (g - 1) * 10 + a;
    const nama = namaTempat(s, letak(nomorAula(indeks, 0))).aula;
    return `<a class="kartu" href="${pre}/aula/${indeks}">${lukisan(s, diAula(kat, indeks)[0] ?? nomorAula(indeks, 0), kat, lang)}<h3>${esc(nama)}</h3><p class="kecil">${angka(diAula(kat, indeks).length, lang)} ${t.karya}</p></a>`;
  }).join('');
  return kerangka(s, lang, `/galeri/${g}`, gal.nama, `<p><a href="${pre}/">← ${t.kembali}</a></p><h1>${esc(gal.nama)}</h1><p class="tagline">${esc(gal.tema)}</p><p class="jumlah"><strong>${angka(jumlahGaleri(kat, g - 1), lang)}</strong> ${t.diGaleri}</p><p class="kecil">${t.semuaHarga}</p><div class="kisi">${aula}</div>`);
}

/** a hall: its collection of painted works, newest first (at most 48 on the page) */
export function halamanAula(s, lang, indeks, kat) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const nama = namaTempat(s, letak(nomorAula(indeks, 0)));
  const semua = diAula(kat, indeks);
  const nomor = semua.slice().reverse().slice(0, 48);
  const kartu = nomor.map((n) => `<a class="karya" href="${pre}/nft/${n}/lihat" data-nomor="${n}">${lukisan(s, n, kat, lang)}<span>${t.seri} ${angka(letak(n).urut + 1, lang)}</span><span class="status"></span></a>`).join('');
  return kerangka(s, lang, `/aula/${indeks}`, nama.aula, `<p><a href="${pre}/galeri/${Math.floor(indeks / 10) + 1}">← ${esc(nama.galeri)}</a></p><h1>${esc(nama.aula)}</h1><p class="tagline">${esc(nama.tema)}</p><p class="jumlah"><strong>${angka(semua.length, lang)}</strong> ${t.diAula}</p><p class="kecil">${t.semuaHarga}</p>${semua.length ? `<h2>${t.pilihan}</h2><div class="kisi kecil-kisi">${kartu}</div>` : `<p>${t.aulaKosong}</p>`}`, { nomor });
}

export function halamanMahakarya(s, lang, kat) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const nomor = (kat?.mahakarya ?? []).slice().sort((a, b) => a - b);
  const kartu = nomor.map((n) => `<a class="karya" href="${pre}/nft/${n}/lihat" data-nomor="${n}">${lukisan(s, n, kat, lang)}<span>No. ${String(letak(n).ke).padStart(3, '0')} · ${formatUsd(hargaUsdc(n))}</span><span class="status"></span></a>`).join('');
  return kerangka(s, lang, '/mahakarya', s.mahakarya, `<p><a href="${pre}/">← ${t.kembali}</a></p><h1>${esc(s.mahakarya)}</h1><p class="jumlah"><strong>${angka(nomor.length, lang)}</strong> ${t.karya}</p><p class="kecil">${t.semuaHarga}</p>${nomor.length ? `<div class="kisi kecil-kisi">${kartu}</div>` : `<p>${t.aulaKosong}</p>`}`, { nomor });
}

export function halamanNft(s, lang, n, alamat, cerita = null) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  const l = letak(n);
  const tempat = namaTempat(s, l);
  const kembali = l.mahakarya ? `${pre}/mahakarya` : `${pre}/aula/${l.indeks}`;
  const rincian = l.mahakarya ? `<dt>${t.galeri}</dt><dd>${esc(s.mahakarya)}</dd>`
    : `<dt>${t.galeri}</dt><dd>${esc(tempat.galeri)}</dd><dt>${t.aula}</dt><dd>${esc(tempat.aula)}</dd><dt>${t.seri}</dt><dd>${angka(l.urut + 1, lang)}</dd>`;
  const tombol = alamat
    ? `<div class="beli" data-nomor="${n}"><button class="tombol" data-mata="usdc">${t.bayarUsdc}</button><button class="tombol kedua" data-mata="eth">${t.bayarEth}</button><p class="kecil">${t.harap}</p><p class="pesan" role="status"></p></div>`
    : `<p class="kecil">${t.belumBuka}</p>`;
  const jdl = cerita?.[`judul_${lang}`] ?? cerita?.judul_en ?? null;
  const narasi = cerita?.[`narasi_${lang}`] ?? null;
  const sf = cerita?.sifat ?? {};
  const kotak = [
    [t.sGaleri, l.mahakarya ? s.mahakarya : tempat.galeri], [t.sSlot, l.mahakarya ? t.mahakarya : tempat.aula],
    [t.sGaya, sf.gaya], [t.sPalet, sf.palet], [t.sSuasana, sf.suasana], [t.sEra, sf.era], [t.sSubjek, sf.subjek],
    [t.sOrientasi, t.persegi], [t.sEdisi, '1/1'], [t.sKreator, s.brand], [t.sTahun, String(cerita?.dilukis ?? '2026').slice(0, 4)],
  ].filter(([, v]) => v);
  const kartuSifat = cerita ? `<details class="sifat" open><summary>${t.sifat} <span class="lencana">${kotak.length}</span></summary><div class="kotak-sifat">${kotak.map(([k, v]) => `<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}</div></details>` : '';
  return kerangka(s, lang, `/nft/${n}/lihat`, jdl ? `${jdl} · ${judul(s, n)}` : judul(s, n), `<p><a href="${kembali}">← ${t.kembali}</a></p><div class="rinci"><img src="/gambar/${n}.svg" alt="${esc(jdl ?? judul(s, n))}" width="600" height="600" loading="eager">
<div><h1>${esc(jdl ?? judul(s, n))}</h1>${jdl ? `<p class="tagline">${esc(judul(s, n))}</p>` : ''}${narasi ? `<h2>${t.ceritaJudul}</h2><p class="narasi">${esc(narasi)}</p>` : ''}${kartuSifat}<dl>${rincian}<dt>${t.nomor}</dt><dd>${n}</dd><dt>${t.harga}</dt><dd class="harga">${formatUsd(hargaUsdc(n))}</dd><dt>${t.pemilik}</dt><dd class="pemilik" data-nomor="${n}">—</dd></dl>${tombol}</div></div>
<section class="catatan"><p>${t.semuaHarga}</p></section>`, { nomor: [n], kontrak: alamat });
}

export function halamanMember(s, lang, alamat) {
  const t = TEKS[lang];
  const pre = lang === 'en' ? '/en' : '';
  return kerangka(s, lang, '/member', t.member, `<p><a href="${pre}/">← ${t.kembali}</a></p><section class="portal" data-portal>
<p class="sambut">${t.member}</p><h1>${t.memberJudul}</h1><p class="ajak">${t.memberAjak}</p>
<div class="portal-masuk"><button class="tombol" data-masuk>${t.masuk}</button>
<form class="portal-alamat" data-alamat><label>${t.atauAlamat}<input name="a" inputmode="text" autocomplete="off" spellcheck="false" placeholder="0x…" pattern="0x[0-9a-fA-F]{40}" required></label><button class="tombol kedua">${t.lihat}</button></form></div>
<div class="portal-akun" data-akun hidden><span class="lencana">${t.anggota}</span><strong data-alamat-akun></strong><span data-jumlah></span><button class="tombol kedua" data-keluar>${t.keluar}</button></div>
<p class="pesan" role="status" data-pesan></p><div class="kisi kecil-kisi" data-koleksi></div></section>`, { kontrak: alamat, member: true, teks: { memuat: t.memuat, kosong: t.kosong, dimiliki: t.dimiliki } });
}

export function lambang(s) {
  const p = s.palet;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${p.gelap}"/><circle cx="32" cy="32" r="20" fill="none" stroke="${p.utama}" stroke-width="4"/><text x="32" y="40" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="${p.utama}">${esc(s.brand[0])}</text></svg>`;
}
