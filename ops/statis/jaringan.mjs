/**
 * The AXTO network on every page (owner, 16 Dec 2026): both homes and every branch website are listed and linked from
 * the menu and the footer of each site, as small cards that all fit on a phone.
 *
 * A branch website is linked only once it answers; until then its card is dimmed ("dalam persiapan", in preparation)
 * and links nowhere, so a visitor never meets a dead page and no page promises anything "soon". The build asks each
 * domain for a few seconds at most (all at once), and the museum is rebuilt every six hours, so a new site shows up as a
 * link on its own.
 */
export const INDUK = ['axto.io', 'axto.my.id'];
export const CABANG = [
  'nfts.my.id',
  '1th.my.id', '2th.my.id', '3th.my.id', '4th.my.id', '5th.my.id', '6th.my.id', '7th.my.id', '8th.my.id', '9th.my.id',
  'auctions.my.id', 'sweep.my.id', 'repay.my.id', 'rebuy.my.id', 'acquisition.my.id',
];

/** A website is live when its home page answers with a page (2xx) or a redirect (3xx). */
export async function hidup(domain, { ambil = fetch, batasMs = 8000 } = {}) {
  try {
    const r = await ambil(`https://${domain}/`, { method: 'GET', redirect: 'manual', headers: { 'user-agent': 'axto-jaringan/1' }, signal: AbortSignal.timeout(batasMs) });
    return r.status >= 200 && r.status < 400;
  } catch {
    return false;
  }
}

/** { domain: true|false } for every branch website; the homes are always linked. */
export async function periksaJaringan(opsi = {}) {
  const hasil = await Promise.all(CABANG.map(async (d) => [d, await hidup(d, opsi)]));
  return Object.fromEntries(hasil);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/**
 * The cards of the network. `situs` is this site's own domain — a home or a branch — marked as the current one; `aktif` the answer of
 * periksaJaringan, `L(id, en)` the page's language.
 */
export function kartuJaringan({ situs = INDUK[0], aktif = {}, L = (id) => id } = {}) {
  const induk = INDUK.map((d) => `<a class="j-induk" href="https://${esc(d)}/"${d === situs ? ' aria-current="page"' : ''}>${esc(d)}</a>`).join('');
  const cabang = CABANG.map((d) => (aktif[d]
    ? `<a href="https://${esc(d)}/"${d === situs ? ' aria-current="page"' : ' rel="noopener"'}>${esc(d.replace(/\.my\.id$/, ''))}<small>.my.id</small></a>`
    : `<span class="persiapan" title="${esc(L('dalam persiapan', 'in preparation'))}">${esc(d.replace(/\.my\.id$/, ''))}<small>.my.id</small></span>`)).join('');
  return `<div class="jaringan" aria-label="${esc(L('Jaringan AXTO', 'AXTO network'))}"><b>${esc(L('Dua situs induk, isi sama', 'Two homes, one museum'))}</b>${induk}<b>${esc(L('Situs cabang', 'Branch websites'))}</b>${cabang}</div>`;
}

/** Two lines for the footer: the homes, then the branch websites — the live ones linked, the others in preparation. */
export function barisJaringan({ situs = INDUK[0], aktif = {}, L = (id) => id } = {}) {
  const induk = INDUK.map((d) => (d === situs ? `<b>${esc(d)}</b>` : `<a href="https://${esc(d)}/">${esc(d)}</a>`)).join(' · ');
  const hidupSaja = CABANG.filter((d) => aktif[d]);
  const persiapan = CABANG.filter((d) => !aktif[d]);
  const cabang = [
    ...hidupSaja.map((d) => (d === situs ? `<b>${esc(d)}</b>` : `<a href="https://${esc(d)}/" rel="noopener">${esc(d)}</a>`)),
    ...(persiapan.length ? [`<span class="persiapan">${esc(persiapan.join(' · '))} — ${esc(L('dalam persiapan', 'in preparation'))}</span>`] : []),
  ].join(' · ');
  return `<p class="induk">${esc(L('Dua situs induk, isi sama', 'Two homes, one museum'))}: ${induk}</p><p class="induk">${esc(L('Situs cabang', 'Branch websites'))}: ${cabang}</p>`;
}
