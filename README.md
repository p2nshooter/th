# th â keluarga situs *th* jaringan AXTO

Repo ini memegang situs-situs **th**: `3th.my.id` dan saudara-saudaranya (`1th` â¦ `9th`.my.id). Setiap situs punya dunia sendiri â nama aula,
nama galeri, warna, huruf, tata letak, lambang â dan **tidak pernah sama** dengan situs cabang lain maupun dua situs induk
(axto.io, axto.my.id). Semua tema ditulis lebih dulu di [TEMA-SITUS.md](TEMA-SITUS.md) supaya tidak ada yang bentrok.

**Cloudflare:** repo ini memakai akun Cloudflare miliknya sendiri. Kuncinya hanya ada sebagai *secret* repo
(`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_KEY`, `CLOUDFLARE_EMAIL`); tidak ada kunci, alamat dompet, atau rincian bisnis di dalam berkas repo ini.

## Status situs

| Situs | Dunia | Dilayani dari |
|---|---|---|
| `3th.my.id` | AXTO Sand Kingdom â Kerajaan Pasir (10 aula Ã 10 galeri) | **repo ini** (sedang dibangun) |
| `nfts`, `1th`, `2th`, `4th`â`9th`.my.id | lihat [TEMA-SITUS.md](TEMA-SITUS.md) | repo `axto` (belum dipindah) |

## Isi repo

| Jalur | Fungsi |
|---|---|
| `TEMA-SITUS.md` | tema semua situs jaringan, aturan "tidak pernah sama" |
| `registry/jaringan.json` | salinan identitas situs lain (cadangan uji; uji memakai data terbaru dari repo `axto` bila bisa) |
| `situs/<domain>/` | identitas dan galeri satu situs (satu situs satu folder; jangan sentuh folder situs lain) |
| `ops/` | pembuat situs statis dan penerbit Cloudflare Pages |
| `test/` | uji: identitas, galeri, hasil bangun |
| `.github/workflows/` | `ci.yml` (uji) dan `deploy.yml` (terbit ke Cloudflare Pages) |

## Perintah

```
node --test test/*.test.mjs                 # semua uji
node ops/bangun.mjs dist 3th.my.id          # bangun satu situs ke dist/3th.my.id/
```

---

## Phase 1.3 migration (20 Dec 2026) — the ten websites as they were

Repository of the **th** business group (Master AXTO Final Gabungan v2, Phase 1.3). It has its own Cloudflare account and its own
secrets (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_KEY`, `CLOUDFLARE_EMAIL`, ...). No other repository's secrets are used, and no secret
value is ever printed, committed or written to a report.

| What | Where |
|---|---|
| Site builder (moved as it was, only the ten th domains) | `ops/cabang/bangun.mjs` |
| Cloudflare Pages / domain engine | `ops/statis/pages.mjs` |
| Read-only audit of this repository's Cloudflare account | `ops/th/audit.mjs` |
| Workflow (manual): `audit` reads only, `deploy` publishes and points the domains | `.github/workflows/th.yml` |

Source: the axto repository, branch `ccr-9ef9a045-gmv4m2`, commit `4eee26c`. The old sites and the old repository are left as they are until the new
ones are proven (Master A.1 §8).
