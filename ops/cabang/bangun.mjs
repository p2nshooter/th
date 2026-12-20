/**
 * The AXTO branch websites (.my.id) — owner, 17 Dec 2026: „link domain cabang aktifin, biar sekali klik langsung ke link
 * partner“. Every branch card in the network menu opens a live site with one click:
 *   - nfts.my.id and 1th–9th.my.id: the NFT websites (one AxtoAula contract each: 1,000,000,000 numbers in 10 halls);
 *   - auctions.my.id: the auction house (AxtoLelang, membership 100 AXTO);
 *   - sweep / repay / rebuy / acquisition.my.id: partner doors of the AXTO buyback Cashier.
 * Plain static files, one Cloudflare Pages project per domain (free: no functions, no daily quota): the home in Indonesian
 * and English, the badge and icons, robots.txt, sitemap.xml and a 404 page. The menu is the same as on axto.io and
 * axto.my.id. An NFT website whose contract is live draws a few random numbers from it in the visitor's browser (one
 * batched call to the public Base RPC), so the load stays with the visitor and no two visits show the same works.
 *
 *   node ops/cabang/bangun.mjs <keluar>   builds every site into <keluar>/<domain>/
 *   node ops/cabang/bangun.mjs --daftar   prints "<domain> <Pages project>" per line (for the workflow)
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CABANG, INDUK, barisJaringan, kartuJaringan } from '../statis/jaringan.mjs';
import { buatIkon, lambang } from '../statis/lambang.mjs';
import { pemilih } from '../statis/abi.mjs';

const AKAR = fileURLToPath(new URL('../../', import.meta.url));
const AXTO = '0xa9c94851F7eF17217326287DC7827966e4d14d55';
const RPC = 'https://mainnet.base.org';
const SCAN = 'https://basescan.org/address/';

/** Cloudflare Pages project of a branch domain: axto-nfts, axto-1th, …, axto-acquisition. */
export const proyek = (d) => `axto-${d.replace(/\.my\.id$/, '')}`;

export const AULA = CABANG.filter((d) => d === 'nfts.my.id' || /^\dth\.my\.id$/.test(d));
export const KASIR = ['sweep.my.id', 'repay.my.id', 'rebuy.my.id', 'acquisition.my.id'];
/** The only NFT website that takes AXTO for now (owner, 17 Dec 2026). */
export const AULA_BUKA = 'nfts.my.id';
const NAMA_AULA = ['Dawn', 'Ocean', 'Forest', 'Dune', 'Crystal', 'Nebula', 'Ember', 'Frost', 'Aurum', 'Night'];
const WARNA_AULA = [18, 200, 130, 36, 285, 255, 4, 190, 46, 228];
const TINGKAT = [
  ['Common', '70 %', '100–199'], ['Uncommon', '20 %', '200–999'], ['Rare', '8 %', '1.000–4.999'],
  ['Epic', '1,9 %', '5.000–9.999'], ['Legendary', '0,1 %', '10.000'],
];
const MITRA = {
  'sweep.my.id': ['Satu pintu untuk melepas karya Anda kembali ke museum.', 'One door to send your works home to the museum.'],
  'repay.my.id': ['Pembayaran buyback langsung ke wallet Anda, dalam mata uang yang sama saat membeli.', 'Buyback payments straight to your wallet, in the currency you bought with.'],
  'rebuy.my.id': ['Kasir membeli kembali karya Anda sesuai ketentuan program buyback AXTO.', 'The Cashier buys your work back under the AXTO buyback programme terms.'],
  'acquisition.my.id': ['Akuisisi karya dengan tenang: harga tetap, dan jalan pulangnya selalu ada.', 'Acquire with peace of mind: a fixed price, and a way home that is always there.'],
};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const baca = (rel) => { const f = join(AKAR, rel); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; };
const sahAlamat = (a) => (/^0x[0-9a-fA-F]{40}$/.test(String(a ?? '')) ? a : null);
const label = (d) => d.replace(/\.my\.id$/, '');

/** Public contract addresses already deployed (contracts/terbit/*.json, ops/statis/kas.json); never wallets. */
export function kontrakTerbit() {
  const nft = baca('contracts/terbit/nft.json') ?? {};
  const lelang = baca('contracts/terbit/AxtoLelang.json') ?? {};
  const kas = baca('ops/statis/kas.json') ?? {};
  return {
    aula: Object.fromEntries(AULA.map((d) => [d, sahAlamat(nft.aula?.[d])]).filter(([, a]) => a)),
    lelang: sahAlamat(lelang.AxtoLelang),
    kas: sahAlamat(kas.kas),
  };
}

const MENU = [
  ['collections/', 'Mahakarya', 'Masterpieces'], ['atelier/', 'Atelier', 'Atelier'], ['salon/', 'Salon', 'Salon'],
  ['salon/nft-partner/', 'NFT Partner', 'NFT Partner'], ['opensea/', 'Di OpenSea', 'On OpenSea'], ['galleries/', 'Galeri axto.io', 'axto.io Galleries'],
  ['muslim/', 'NFT Muslim', 'Muslim NFTs'], ['instrumen-suci/', 'Instrumen Suci', 'Sacred Instruments'], ['buyback/', 'Buyback', 'Buyback'],
  ['kasir/', 'Kasir', 'Cashier'], ['guide/', 'Panduan', 'Guide'], ['about/', 'Museum', 'The Museum'],
];

const CSS = `:root{--latar:#050a18;--kartu:#0b1430;--emas:#d4ae4c;--emas2:#ecd08a;--teks:#ece5d3;--redup:#9fb0cc;--garis:rgba(212,174,76,.24);--foil:linear-gradient(115deg,#b8862b 0%,#f3d98b 16%,#fff1c1 30%,#d4ae4c 44%,#f6dc8e 58%,#b58a2a 74%,#f0d084 88%,#b8862b 100%)}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:radial-gradient(120% 80% at 50% -10%,#14203f 0,var(--latar) 60%);background-color:var(--latar);color:var(--teks);font-family:Inter,system-ui,sans-serif;font-weight:300;line-height:1.65;min-height:100vh}
a{color:var(--emas2);text-decoration:none}a:hover{text-decoration:underline}
.serif,h1,h2,h3{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;line-height:1.15}
header{position:sticky;top:0;z-index:50;background:rgba(5,10,24,.86);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--garis)}
header .m{max-width:1180px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px}
.logo{display:flex;align-items:center;gap:12px;color:var(--teks)}.logo:hover{text-decoration:none}.logo img{border-radius:50%}
.kata{display:flex;flex-direction:column;line-height:1}.kata b{font-family:Cinzel,serif;font-size:1.35rem;letter-spacing:.32em;font-weight:500}.kata small{margin-top:5px;font-family:Cinzel,serif;font-size:.56rem;letter-spacing:.32em;color:var(--emas2)}
.foil{background:var(--foil);-webkit-background-clip:text;background-clip:text;color:transparent}
#menu-buka{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;border:1px solid var(--garis);background:var(--kartu);color:var(--emas2);font-size:1.1rem;cursor:pointer;position:relative;z-index:82}
nav.menu{display:none}
body.menu-terbuka{overflow:hidden}body.menu-terbuka header{backdrop-filter:none;-webkit-backdrop-filter:none;background:var(--latar)}body.menu-terbuka .logo{position:relative;z-index:82}body.menu-terbuka #menu-buka{font-size:0}body.menu-terbuka #menu-buka:before{content:"✕";font-size:1.05rem}
body.menu-terbuka nav.menu{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:min-content;gap:10px;align-content:start;position:fixed;inset:0;z-index:80;overflow-y:auto;padding:calc(84px + env(safe-area-inset-top,0px)) 14px calc(22px + env(safe-area-inset-bottom,0px));background:var(--latar)}
nav.menu a{display:flex;align-items:center;justify-content:center;min-height:clamp(52px,8vh,72px);padding:8px 10px;text-align:center;font-family:"Cormorant Garamond",Georgia,serif;font-size:clamp(1.02rem,2.7vh,1.3rem);font-weight:600;line-height:1.15;color:var(--teks);border:1px solid var(--garis);border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.01))}
nav.menu a:hover{text-decoration:none;border-color:rgba(230,200,111,.6)}
nav.menu a.masuk-link{grid-column:1/-1;min-height:48px;border:0;border-radius:99px;background:var(--foil);color:#1a1405;font-family:Inter,sans-serif;font-size:.8rem;font-weight:500;letter-spacing:.24em}
nav.menu a.bahasa{grid-column:1/-1;justify-self:center;min-height:0;padding:7px 22px;border-radius:99px;font-family:Inter,sans-serif;font-size:.72rem;letter-spacing:.24em}
nav.menu .jaringan{display:grid;grid-column:1/-1;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:8px;padding-top:12px;border-top:1px solid var(--garis)}
nav.menu .jaringan b{grid-column:1/-1;margin:2px 0 0;text-align:center;font-size:.64rem;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:var(--redup)}
nav.menu .jaringan a,nav.menu .jaringan span{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:38px;padding:4px 3px;border:1px solid var(--garis);border-radius:11px;background:rgba(255,255,255,.04);font-family:inherit;font-size:.8rem;font-weight:500;line-height:1.1;overflow-wrap:anywhere}
nav.menu .jaringan a.j-induk{grid-column:span 2;font-size:.9rem}nav.menu .jaringan a[aria-current]{border-color:rgba(230,200,111,.65);background:rgba(230,200,111,.12)}
nav.menu .jaringan small{font-size:.58rem;opacity:.6}nav.menu .jaringan .persiapan{opacity:.45;border-style:dashed}
@media(min-width:600px){body.menu-terbuka nav.menu{grid-template-columns:repeat(3,minmax(0,1fr));max-width:820px;margin:0 auto}nav.menu .jaringan{grid-template-columns:repeat(6,minmax(0,1fr))}}
main{max-width:1080px;margin:0 auto;padding:34px 16px 60px}
.pentas{text-align:center;padding:26px 0 10px}.pentas .label{font-size:.68rem;letter-spacing:.34em;text-transform:uppercase;color:var(--redup)}
.pentas h1{margin:12px 0 10px;font-size:clamp(2.3rem,7vw,4rem)}.pentas .tagline{margin:0 auto;max-width:720px;font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-size:clamp(1.25rem,3.6vw,1.7rem);color:var(--emas2)}
.tombol-baris{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:22px 0 6px}
.tombol{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:10px 22px;border-radius:99px;border:1px solid var(--garis);color:var(--teks);font-size:.74rem;letter-spacing:.2em;text-transform:uppercase}
.tombol.utama{border:0;background:var(--foil);color:#1a1405;font-weight:500}.tombol:hover{text-decoration:none;border-color:rgba(230,200,111,.6)}
section{margin:40px 0}section>h2{text-align:center;font-size:clamp(1.6rem,4.6vw,2.3rem);margin:0 0 8px}section>p.sub{text-align:center;color:var(--redup);max-width:720px;margin:0 auto 20px}
.kisi{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:12px}
.kartu{padding:18px;border:1px solid var(--garis);border-radius:18px;background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.01))}
.kartu h3{margin:0 0 6px;font-size:1.3rem;color:var(--emas2)}.kartu p{margin:0;color:var(--teks)}
table{width:100%;border-collapse:collapse;font-size:.92rem}th,td{padding:10px 8px;border-bottom:1px solid var(--garis);text-align:left}th{color:var(--redup);font-weight:400;font-size:.72rem;letter-spacing:.16em;text-transform:uppercase}
.aula-daftar{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.aula-daftar span{padding:7px 14px;border-radius:99px;border:1px solid var(--garis);font-size:.85rem}
.kontrak{word-break:break-all;font-family:ui-monospace,Menlo,monospace;font-size:.86rem}
.galeri{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(150px,46%),1fr));gap:12px}.galeri figure{margin:0;border:1px solid var(--garis);border-radius:16px;overflow:hidden;background:var(--kartu)}
.galeri img{display:block;width:100%;aspect-ratio:1;background:#0b0b14}.galeri figcaption{padding:8px 10px;font-size:.8rem;color:var(--redup)}.galeri figcaption b{color:var(--teks);font-weight:500}
.langkah{counter-reset:l;list-style:none;padding:0;display:grid;gap:10px}.langkah li{counter-increment:l;position:relative;padding:14px 16px 14px 52px;border:1px solid var(--garis);border-radius:14px}
.langkah li:before{content:counter(l);position:absolute;left:16px;top:13px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--foil);color:#1a1405;font-size:.8rem;font-weight:500}
.catatan{color:var(--redup);font-size:.88rem;text-align:center}
footer{border-top:1px solid var(--garis);padding:28px 16px 40px;text-align:center;color:var(--redup);font-size:.84rem}footer .induk{margin:6px 0;line-height:1.7}footer .induk a{color:var(--teks)}footer .induk .persiapan{opacity:.7}`;

/** The menu sheet: the same cards as axto.io and axto.my.id, then the AXTO network with this site marked. */
function menu({ domain, b, L }) {
  const pre = b === 'en' ? 'en/' : '';
  const kartu = MENU.map(([p, id, en]) => `<a href="https://axto.io/${pre}${p}">${esc(b === 'en' ? en : id)}</a>`).join('');
  const aktif = Object.fromEntries(CABANG.map((d) => [d, true]));
  return `<nav class="menu" id="menu">${kartu}<a class="masuk-link" href="https://axto.io/${pre}akun/">${L('Masuk · Daftar', 'Sign in · Join')}</a><a class="bahasa" href="/${b === 'en' ? '' : 'en/'}" hreflang="${b === 'en' ? 'id' : 'en'}" lang="${b === 'en' ? 'id' : 'en'}">${b === 'en' ? 'ID' : 'EN'}</a>${kartuJaringan({ situs: domain, aktif, L })}</nav>`;
}

function halaman({ domain, b, L, judul, desk, isi, nama }) {
  const url = `https://${domain}/${b === 'en' ? 'en/' : ''}`;
  const aktif = Object.fromEntries(CABANG.map((d) => [d, true]));
  const ld = { '@context': 'https://schema.org', '@type': 'WebSite', name: nama, url, inLanguage: b, publisher: { '@type': 'Organization', name: 'AXTO', url: 'https://axto.io/' } };
  return `<!doctype html><html lang="${b}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(judul)}</title><meta name="description" content="${esc(desk)}"><link rel="canonical" href="${url}">
<link rel="alternate" hreflang="id" href="https://${domain}/"><link rel="alternate" hreflang="en" href="https://${domain}/en/"><link rel="alternate" hreflang="x-default" href="https://${domain}/">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(judul)}"><meta property="og:description" content="${esc(desk)}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://${domain}/ikon-512.png">
<meta name="theme-color" content="#050a18"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@300;400;500&display=swap">
<style>${CSS}</style><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head>
<body><header><div class="m"><a class="logo" href="/${b === 'en' ? 'en/' : ''}" aria-label="${esc(nama)}">${lambang('h')}<span class="kata"><b class="foil">AXTO</b><small>${esc(label(domain).toUpperCase())} · MY.ID</small></span></a>${menu({ domain, b, L })}<button id="menu-buka" aria-label="Menu" aria-controls="menu" aria-expanded="false">☰</button></div></header>
<main>${isi}</main>
<footer><p class="induk">${esc(nama)} · ${L('bagian dari jaringan AXTO di Base', 'part of the AXTO network on Base')}</p>${barisJaringan({ situs: domain, aktif, L })}<p>© ${new Date().getUTCFullYear()} AXTO · <a href="https://axto.io/${b === 'en' ? 'en/' : ''}">axto.io</a></p></footer>
<script>(()=>{const b=document.body,t=document.getElementById('menu-buka');t.addEventListener('click',()=>{const o=b.classList.toggle('menu-terbuka');t.setAttribute('aria-expanded',o)});document.addEventListener('keydown',(e)=>{if(e.key==='Escape'){b.classList.remove('menu-terbuka');t.setAttribute('aria-expanded','false')}})})();</script>
</body></html>`;
}

/** A few random numbers drawn live from the website's contract in the visitor's browser (one batched RPC call). */
function galeriHidup({ alamat, L }) {
  const k = { rpc: RPC, alamat, gambar: `0x${pemilih('gambar(uint256)')}`, harga: `0x${pemilih('harga(uint256)')}`, ada: `0x${pemilih('ada(uint256)')}`, milik: L('Sudah dimiliki', 'Owned'), bebas: L('Tersedia', 'Available') };
  return `<div class="galeri" id="galeri" aria-live="polite"></div>
<script>(async()=>{const K=${JSON.stringify(k)};const g=document.getElementById('galeri');if(!g)return;
const n=[];while(n.length<6){const x=1+Math.floor(Math.random()*1e9);if(!n.includes(x))n.push(x)}
const p=(s,x)=>s+x.toString(16).padStart(64,'0');let id=0;const q=[];for(const x of n){q.push({jsonrpc:'2.0',id:id++,method:'eth_call',params:[{to:K.alamat,data:p(K.gambar,x)},'latest']},{jsonrpc:'2.0',id:id++,method:'eth_call',params:[{to:K.alamat,data:p(K.harga,x)},'latest']},{jsonrpc:'2.0',id:id++,method:'eth_call',params:[{to:K.alamat,data:p(K.ada,x)},'latest']})}
try{const r=await fetch(K.rpc,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(q)});const j=await r.json();const h=Object.fromEntries((Array.isArray(j)?j:[]).map((x)=>[x.id,x.result]));
const teks=(r)=>{const s=r.slice(2),o=parseInt(s.slice(0,64),16)*2,l=parseInt(s.slice(o,o+64),16),x=s.slice(o+64,o+64+l*2);return new TextDecoder().decode(Uint8Array.from(x.match(/../g)||[],(c)=>parseInt(c,16)))};
const axto=(r)=>{const v=BigInt(r);const w=v/10n**18n;return w.toLocaleString('id-ID')};
n.forEach((x,i)=>{const s=h[3*i],v=h[3*i+1],a=h[3*i+2];if(!s||!v)return;const f=document.createElement('figure');const im=document.createElement('img');im.alt='#'+x;im.loading='lazy';im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(teks(s));const c=document.createElement('figcaption');const t=document.createElement('b');t.textContent='#'+x.toLocaleString('id-ID');c.append(t,document.createTextNode(' · '+axto(v)+' AXTO · '+(a&&BigInt(a)?K.milik:K.bebas)));f.append(im,c);g.append(f)})}catch(e){g.remove()}})();</script>`;
}

function isiAula({ domain, L, kontrak }) {
  const urut = AULA.indexOf(domain);
  const nama = `AXTO ${label(domain).toUpperCase()}`;
  const buka = domain === AULA_BUKA;
  const alamat = kontrak.aula[domain];
  const aula = NAMA_AULA.map((n, i) => `<span style="border-color:hsl(${WARNA_AULA[i]},70%,55%,.6)">${i + 1}. ${n}</span>`).join('');
  const tingkat = TINGKAT.map(([t, p, h]) => `<tr><td>${t}</td><td>${p}</td><td>${h} AXTO</td></tr>`).join('');
  const status = buka
    ? L('Situs NFT AXTO yang menerima pembayaran dengan koin AXTO.', 'The AXTO NFT website that takes payment in AXTO coin.')
    : L(`Untuk saat ini pembelian dengan koin AXTO hanya dilayani di <a href="https://${AULA_BUKA}/">${AULA_BUKA}</a>.`, `For now, purchases with AXTO coin are served only at <a href="https://${AULA_BUKA}/en/">${AULA_BUKA}</a>.`);
  const beli = buka && alamat ? `<section><h2>${L('Cara Membeli', 'How to Buy')}</h2><p class="sub">${L('Langsung dari dompet Anda ke kontrak — tanpa perantara.', 'Straight from your wallet to the contract — no middleman.')}</p><ol class="langkah">
<li>${L('Siapkan dompet di jaringan Base berisi koin AXTO dan sedikit ETH untuk gas.', 'Prepare a wallet on Base holding AXTO coin and a little ETH for gas.')} <a href="https://app.uniswap.org/swap?chain=base&amp;outputCurrency=${AXTO}" rel="noopener">${L('AXTO di Uniswap', 'AXTO on Uniswap')}</a></li>
<li>${L(`Izinkan kontrak memakai AXTO sebesar total harga: di <a href="${SCAN}${AXTO}#writeContract" rel="noopener">kontrak AXTO</a> pilih <code>approve</code>, isi alamat kontrak situs ini dan jumlahnya.`, `Allow the contract to spend AXTO up to the total price: on the <a href="${SCAN}${AXTO}#writeContract" rel="noopener">AXTO contract</a> choose <code>approve</code> with this website's contract address and the amount.`)}</li>
<li>${L(`Di <a href="${SCAN}${alamat}#writeContract" rel="noopener">kontrak ${esc(nama)}</a> pilih <code>beli</code>: daftar nomor (maks. 5) dan batas bayar. NFT langsung lahir di dompet Anda.`, `On the <a href="${SCAN}${alamat}#writeContract" rel="noopener">${esc(nama)} contract</a> choose <code>beli</code>: the numbers (at most 5) and your payment cap. The NFTs are born straight in your wallet.`)}</li>
</ol></section>` : '';
  return {
    nama,
    judul: L(`${nama} — 1 Miliar NFT Satu-satunya di 10 Aula | ${domain}`, `${nama} — 1 Billion One-of-One NFTs in 10 Halls | ${domain}`),
    desk: L(`${nama}: 1.000.000.000 NFT satu-satunya di 10 aula, setiap nomor punya harga, warna, dan animasinya sendiri, lahir di jaringan Base saat dibeli. Harga 100–10.000 AXTO.`, `${nama}: 1,000,000,000 one-of-one NFTs in 10 halls, every number with its own price, colours and animation, born on Base when bought. Prices 100–10,000 AXTO.`),
    isi: `<div class="pentas"><div class="label">${L(`Situs NFT AXTO ${urut + 1} dari 10`, `AXTO NFT website ${urut + 1} of 10`)}</div><h1 class="foil">${esc(nama)}</h1>
<p class="tagline">${L('Satu miliar karya satu-satunya. Setiap nomor punya harga, warna, dan animasinya sendiri — tidak pernah sama.', 'One billion one-of-one works. Every number has its own price, colours and animation — never the same twice.')}</p>
<p>${status}</p><div class="tombol-baris">${alamat ? `<a class="tombol utama" href="${SCAN}${alamat}" rel="noopener">${L('Kontrak di BaseScan', 'Contract on BaseScan')}</a>` : ''}<a class="tombol" href="https://axto.io/${L('', 'en/')}">${L('Museum axto.io', 'axto.io Museum')}</a></div></div>
${alamat ? `<section><h2>${L('Dari Kontraknya, Saat Ini Juga', 'Straight from Its Contract, Right Now')}</h2><p class="sub">${L('Enam nomor acak digambar langsung oleh kontrak di jaringan Base — muat ulang untuk melihat karya lain.', 'Six random numbers drawn live by the contract on Base — reload to see other works.')}</p>${galeriHidup({ alamat, L })}</section>` : ''}
<section><h2>${L('Sepuluh Aula', 'Ten Halls')}</h2><p class="sub">${L('100.000.000 nomor di setiap aula, masing-masing dengan warnanya sendiri.', '100,000,000 numbers in every hall, each with colours of its own.')}</p><div class="aula-daftar">${aula}</div></section>
<section><h2>${L('Harga Tetap per Nomor', 'A Fixed Price per Number')}</h2><p class="sub">${L('Kelangkaan dan harga setiap nomor sudah tertulis di kontrak dan dapat dibaca siapa saja.', 'Every number’s rarity and price are written in the contract for anyone to read.')}</p>
<div class="kartu"><table><thead><tr><th>${L('Tingkat', 'Tier')}</th><th>${L('Porsi', 'Share')}</th><th>${L('Harga', 'Price')}</th></tr></thead><tbody>${tingkat}</tbody></table></div></section>
<section><h2>${L('Adil untuk Semua Kolektor', 'Fair to Every Collector')}</h2><div class="kisi">
<div class="kartu"><h3>${L('Lazy mint', 'Lazy mint')}</h3><p>${L('NFT baru lahir di jaringan Base saat dibeli, langsung ke dompet pembeli. Gas ditanggung pembeli.', 'An NFT is born on Base when it is bought, straight into the buyer’s wallet. The buyer pays the gas.')}</p></div>
<div class="kartu"><h3>${L('Tanpa borong', 'No buying sprees')}</h3><p>${L('Saat ini maksimal 5 NFT per transaksi dan 5 per dompet, bertambah 5 untuk setiap NFT AXTO dari situs lain yang Anda pegang (maks. 10 dihitung per koleksi), hingga 500.', 'At present at most 5 NFTs per transaction and 5 per wallet, plus 5 for every AXTO NFT from another website you hold (at most 10 counted per collection), up to 500.')}</p></div>
<div class="kartu"><h3>${L('Seni di rantai', 'Art on chain')}</h3><p>${L('Gambar dan animasinya dibuat oleh kontrak sendiri — tanpa server, tidak bisa hilang.', 'The picture and its animation are drawn by the contract itself — no server, nothing to lose.')}</p></div>
<div class="kartu"><h3>${L('Satu nomor, satu pemilik', 'One number, one owner')}</h3><p>${L('Suplai setiap nomor hanya 1. Royalti kreator 2,5% pada setiap penjualan kembali.', 'Every number exists once. A 2.5% creator royalty applies to every resale.')}</p></div>
</div></section>${beli}
${alamat ? `<section><h2>${L('Kontrak', 'Contract')}</h2><div class="kartu"><p class="kontrak"><a href="${SCAN}${alamat}" rel="noopener">${alamat}</a></p><p class="catatan">${L('Jaringan Base · ERC-721 · satu alamat untuk seluruh 1 miliar NFT situs ini', 'Base network · ERC-721 · one address for all 1 billion NFTs of this website')}</p></div></section>` : ''}`,
  };
}

function isiLelang({ L, kontrak }) {
  const alamat = kontrak.lelang;
  const nama = 'AXTO Auctions';
  return {
    nama,
    judul: L('AXTO Auctions — Rumah Lelang NFT dengan Koin AXTO | auctions.my.id', 'AXTO Auctions — The NFT Auction House in AXTO Coin | auctions.my.id'),
    desk: L('Rumah lelang NFT jaringan AXTO di Base: keanggotaan 100 AXTO sekali bayar, aktif seketika oleh smart contract, lalu lelang NFT Anda dengan koin AXTO.', 'The AXTO network’s NFT auction house on Base: a one-time 100 AXTO membership, activated at once by the smart contract, then auction your NFTs in AXTO coin.'),
    isi: `<div class="pentas"><div class="label">${L('Rumah lelang jaringan AXTO', 'The AXTO network auction house')}</div><h1 class="foil">${nama}</h1>
<p class="tagline">${L('Lelang NFT dengan koin AXTO, dijalankan sepenuhnya oleh smart contract di jaringan Base.', 'NFT auctions in AXTO coin, run entirely by a smart contract on Base.')}</p>
<div class="tombol-baris">${alamat ? `<a class="tombol utama" href="${SCAN}${alamat}#writeContract" rel="noopener">${L('Kontrak lelang', 'Auction contract')}</a>` : ''}<a class="tombol" href="https://${AULA_BUKA}/${L('', 'en/')}">${AULA_BUKA}</a></div></div>
<section><h2>${L('Keanggotaan 100 AXTO', 'Membership: 100 AXTO')}</h2><p class="sub">${L('Sekali bayar, aktif seketika — tanpa menunggu pemeriksaan siapa pun.', 'Paid once, active at once — no waiting for anyone’s review.')}</p><ol class="langkah">
<li>${L('Setiap calon anggota punya <b>kotak bayar pribadi</b> — alamatnya dibaca dari kontrak lelang dengan <code>kotakBayar</code> (alamat dompet Anda).', 'Every future member has a <b>personal payment box</b> — read its address from the auction contract with <code>kotakBayar</code> (your wallet address).')}</li>
<li>${L('Kirim 100 AXTO ke kotak itu dari dompet mana pun, misalnya dengan memindai kode QR-nya, lalu panggil <code>aktifkan</code>. Atau langsung dari dompet Anda: <code>approve</code> 100 AXTO lalu <code>daftar</code>.', 'Send 100 AXTO to that box from any wallet, for instance by scanning its QR code, then call <code>aktifkan</code>. Or straight from your wallet: <code>approve</code> 100 AXTO, then <code>daftar</code>.')}</li>
<li>${L('Kontrak meneruskan pembayaran dan mengaktifkan keanggotaan Anda dalam transaksi yang sama.', 'The contract forwards the payment and activates your membership in the same transaction.')}</li>
</ol></section>
<section><h2>${L('Melelang NFT Anda', 'Auctioning Your NFTs')}</h2><div class="kisi">
<div class="kartu"><h3>${L('Mulai lelang', 'Start an auction')}</h3><p>${L('Anggota memasang NFT ERC-721 atau ERC-1155 dengan harga awal dan durasi (<code>mulaiLelang</code>).', 'Members list an ERC-721 or ERC-1155 NFT with a starting price and a duration (<code>mulaiLelang</code>).')}</p></div>
<div class="kartu"><h3>${L('Menawar dengan AXTO', 'Bid in AXTO')}</h3><p>${L('Penawaran dalam koin AXTO, dijaga kontrak sampai lelang selesai (<code>tawar</code>).', 'Bids are in AXTO coin, held by the contract until the auction ends (<code>tawar</code>).')}</p></div>
<div class="kartu"><h3>${L('Selesai oleh kontrak', 'Settled by the contract')}</h3><p>${L('Saat waktu habis, kontrak menyerahkan NFT kepada pemenang dan koin kepada penjual (<code>selesaikan</code>).', 'When time is up the contract hands the NFT to the winner and the coins to the seller (<code>selesaikan</code>).')}</p></div>
</div></section>
${alamat ? `<section><h2>${L('Kontrak', 'Contract')}</h2><div class="kartu"><p class="kontrak"><a href="${SCAN}${alamat}" rel="noopener">${alamat}</a></p><p class="catatan">${L('Jaringan Base · keanggotaan 100 AXTO', 'Base network · membership 100 AXTO')}</p></div></section>` : ''}`,
  };
}

function isiKasir({ domain, L, kontrak }) {
  const nama = `AXTO ${label(domain).replace(/^./, (c) => c.toUpperCase())}`;
  const [id, en] = MITRA[domain];
  const pre = L('', 'en/');
  return {
    nama,
    judul: L(`${nama} — Mitra Kasir Buyback AXTO | ${domain}`, `${nama} — AXTO Buyback Cashier Partner | ${domain}`),
    desk: L(`${nama}, mitra Kasir buyback AXTO: Kasir hidup di smart contract di jaringan Base, siap melayani pemegang karya axto.io siang dan malam.`, `${nama}, a partner of the AXTO buyback Cashier: the Cashier lives in a smart contract on Base, serving axto.io collectors day and night.`),
    isi: `<div class="pentas"><div class="label">${L('Mitra Kasir buyback AXTO', 'AXTO buyback Cashier partner')}</div><h1 class="foil">${esc(nama)}</h1>
<p class="tagline">${L('Siap melayani 50 tahun.', 'Ready to serve for 50 years.')}</p><p>${L(id, en)}</p>
<div class="tombol-baris"><a class="tombol utama" href="https://axto.io/${pre}kasir/">${L('Buka Kasir', 'Open the Cashier')}</a><a class="tombol" href="https://axto.io/${pre}buyback/">${L('Ketentuan buyback', 'Buyback terms')}</a></div></div>
<section><h2>${L('Kasir yang Tak Pernah Tutup', 'A Cashier That Never Closes')}</h2><p class="sub">${L('Kasir tidak tinggal di satu situs — ia hidup di smart contract di jaringan Base dan bekerja siang dan malam. Situs ini adalah salah satu pintu mitranya.', 'The Cashier does not live on one website — it lives in a smart contract on Base and works day and night. This website is one of its partner doors.')}</p>
<div class="kisi"><div class="kartu"><h3>${L('Daftarkan wallet', 'Register your wallet')}</h3><p>${L('Sekali saja, satu transaksi kecil di jaringan Base.', 'Just once, one small transaction on Base.')}</p></div>
<div class="kartu"><h3>${L('Ajukan buyback', 'Request a buyback')}</h3><p>${L('Dari wallet pemegang karya, sesuai ketentuan program buyback AXTO.', 'From the wallet holding the work, under the AXTO buyback programme terms.')}</p></div>
<div class="kartu"><h3>${L('Pembayaran seketika', 'Paid at once')}</h3><p>${L('Dibayar dalam transaksi yang sama, dengan mata uang yang sama seperti saat membeli.', 'Paid in the same transaction, in the same currency you bought with.')}</p></div></div></section>
${kontrak.kas ? `<section><h2>${L('Kontrak Kasir', 'Cashier Contract')}</h2><div class="kartu"><p class="kontrak"><a href="${SCAN}${kontrak.kas}" rel="noopener">${kontrak.kas}</a></p></div></section>` : ''}
<p class="catatan"><a href="https://axto.io/${pre}guide/">${L('Panduan lengkap di axto.io', 'The full guide at axto.io')}</a></p>`,
  };
}

/** Builds one branch website into `keluar` (both languages, icons, robots, sitemap, 404). */
export async function bangunSitus(domain, keluar, { sharp, kontrak = kontrakTerbit() } = {}) {
  const buat = (b) => {
    const L = (id, en) => (b === 'en' ? en : id);
    if (AULA.includes(domain)) return isiAula({ domain, L, kontrak });
    if (domain === 'auctions.my.id') return isiLelang({ L, kontrak });
    if (KASIR.includes(domain)) return isiKasir({ domain, L, kontrak });
    throw new Error(`situs cabang tidak dikenal: ${domain}`);
  };
  rmSync(keluar, { recursive: true, force: true });
  mkdirSync(join(keluar, 'en'), { recursive: true });
  for (const b of ['id', 'en']) {
    const L = (id, en) => (b === 'en' ? en : id);
    const h = buat(b);
    writeFileSync(join(keluar, b === 'en' ? 'en/index.html' : 'index.html'), halaman({ domain, b, L, ...h }));
  }
  const L = (id) => id;
  const h = buat('id');
  writeFileSync(join(keluar, '404.html'), halaman({ domain, b: 'id', L, nama: h.nama, judul: `404 — ${h.nama}`, desk: h.desk, isi: `<div class="pentas"><h1 class="foil">404</h1><p class="tagline">Halaman ini tidak ada · This page does not exist</p><div class="tombol-baris"><a class="tombol utama" href="/">${esc(h.nama)}</a><a class="tombol" href="https://axto.io/">axto.io</a></div></div>` }));
  writeFileSync(join(keluar, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: https://${domain}/sitemap.xml\n`);
  const hari = new Date().toISOString().slice(0, 10);
  writeFileSync(join(keluar, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'en/'].map((p) => `<url><loc>https://${domain}/${p}</loc><lastmod>${hari}</lastmod></url>`).join('')}</urlset>\n`);
  writeFileSync(join(keluar, '_headers'), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/thumb/*\n  Cache-Control: public, max-age=31536000, immutable\n');
  if (sharp) await buatIkon({ sharp, KELUAR: keluar });
  return h.nama;
}

// Master AXTO v2 Phase 1.3 (20 Dec 2026): this repository (th) owns only these ten websites; the other branch sites live in their own repositories
const MILIK = new Set(['1th.my.id', '2th.my.id', '3th.my.id', '4th.my.id', '5th.my.id', '6th.my.id', '7th.my.id', '8th.my.id', '9th.my.id', 'rebuy.my.id']);

async function utama() {
  if (process.argv[2] === '--daftar') {
    for (const d of CABANG.filter((x) => MILIK.has(x))) console.log(`${d} ${proyek(d)}`);
    return;
  }
  const keluar = process.argv[2];
  if (!keluar) throw new Error('pemakaian: node ops/cabang/bangun.mjs <keluar> | --daftar');
  const sharp = createRequire(join(AKAR, 'worker', 'package.json'))('sharp');
  const kontrak = kontrakTerbit();
  console.log(`kontrak terbit: ${Object.keys(kontrak.aula).length} situs NFT · lelang ${kontrak.lelang ? 'ya' : 'belum'} · Kasir ${kontrak.kas ? 'ya' : 'belum'}`);
  for (const d of CABANG.filter((x) => MILIK.has(x))) console.log(`${d}: ${await bangunSitus(d, join(keluar, d), { sharp, kontrak })}`);
  if (!INDUK.includes('axto.io')) throw new Error('jaringan tanpa axto.io');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  utama().catch((e) => { console.error(`Gagal: ${e?.message ?? e}`); process.exit(1); });
}
