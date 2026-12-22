/* Read-only status of the nine th website contracts: whether each exists on Base yet, and the price. No wallet. */
(async () => {
  const RPC = 'https://mainnet.base.org';
  const r = await (await fetch('/terbit/rencana.json')).json();
  const panggil = async (calls) => {
    const res = await (await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(calls.map((c, i) => ({ jsonrpc: '2.0', id: i, ...c }))) })).json();
    const m = new Map(res.map((x) => [x.id, x.result]));
    return calls.map((_, i) => m.get(i) ?? null);
  };
  const kode = await panggil(r.th.map((t) => ({ method: 'eth_getCode', params: [t.alamat, 'latest'] })));
  let ada = 0;
  document.getElementById('daftar').innerHTML = r.th.map((t, i) => {
    const hidup = kode[i] && kode[i].length > 2;
    if (hidup) ada += 1;
    return `<li><b>${t.domain}</b> ${t.nama} — <code>${t.alamat}</code> <span class="${hidup ? 'ok' : 'belum'}">${hidup ? 'aktif' : 'belum terbit'}</span></li>`;
  }).join('');
  document.getElementById('ringkas').textContent = `${ada} dari 9 kontrak sudah terbit. Harga setiap NFT $${r.harga / 1e6}, dibayar USDC atau ETH.`;
})().catch((e) => { document.getElementById('ringkas').textContent = `Gagal membaca jaringan: ${e?.message ?? e}`; });
