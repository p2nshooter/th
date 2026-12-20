/**
 * AdSense axto.io — one account, one source (owner, 16 Dec 2026: „Masukin ini untuk verifikasi ads.txt AdSense axto.io“).
 * The ads.txt line is what AdSense reads to verify the site; the meta tag sits on every page; the loader only on pages that
 * are indexed (never on the 404, the "being renewed" pages, the portal or the token endpoints).
 */
export const ADSENSE = 'ca-pub-5928074389292014';
export const ADS_BARIS = `google.com, ${ADSENSE.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`;
export const ADS_TXT = `${ADS_BARIS}\n`;
export const ADSENSE_META = `<meta name="google-adsense-account" content="${ADSENSE}">`;
export const ADSENSE_LOADER = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" crossorigin="anonymous"></script>`;
