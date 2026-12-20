/**
 * Crawler AI/SEO yang hanya boleh merayapi halaman STATIS axto.io (pemilik, 3 Des 2026: „bebas dari down dan bebas dari
 * serangan“ + „jgn sampe ada tagihan di akun CF yang baru“). Diukur 3 Des: GPTBot ±54 rb permintaan/hari di halaman NFT per
 * token & pemutar Heroes — lebih dari separuh jatah fungsi gratis 100 rb/hari. Dipakai robots.txt (bangun.mjs) dan aturan
 * WAF kustom gratis (pages.mjs batas). OpenSea, Googlebot & peramban tidak termasuk.
 */
export const CRAWLER = ['GPTBot', 'CCBot', 'ClaudeBot', 'anthropic-ai', 'Bytespider', 'Amazonbot', 'meta-externalagent', 'Diffbot',
  'ImagesiftBot', 'AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'PetalBot', 'KeenableBot', 'DataForSeoBot', 'BLEXBot', 'Barkrowler'];

/** Awalan jalur yang memanggil fungsi Pages (dinamis) — crawler di atas dilarang di sini. */
export const JALUR_DINAMIS = ['/en/nft/', '/id/nft/', '/en/verify/', '/id/verifikasi/', '/heroes/', '/play/', '/gplay/', '/gpu/', '/img/',
  '/api/', '/internal/', '/_d/', '/mahakarya', '/x/', '/unduh/'];

/** Halaman verifikasi per token: tipis & jutaan jumlahnya — semua crawler dilarang (tidak bernilai SEO, memakai jatah). */
export const JALUR_TIPIS = ['/en/verify/', '/id/verifikasi/'];
