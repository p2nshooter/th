# th — keluarga situs *th* jaringan AXTO

Repo ini memegang situs-situs **th**: `3th.my.id` dan saudara-saudaranya (`1th` … `9th`.my.id). Setiap situs punya dunia sendiri — nama aula,
nama galeri, warna, huruf, tata letak, lambang — dan **tidak pernah sama** dengan situs cabang lain maupun dua situs induk
(axto.io, axto.my.id). Semua tema ditulis lebih dulu di [TEMA-SITUS.md](TEMA-SITUS.md) supaya tidak ada yang bentrok.

**Cloudflare:** repo ini memakai akun Cloudflare miliknya sendiri. Kuncinya hanya ada sebagai *secret* repo
(`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_KEY`, `CLOUDFLARE_EMAIL`); tidak ada kunci, alamat dompet, atau rincian bisnis di dalam berkas repo ini.

## Status situs

| Situs | Dunia | Dilayani dari |
|---|---|---|
| `3th.my.id` | AXTO Sand Kingdom — Kerajaan Pasir (10 aula × 10 galeri) | **repo ini** (sedang dibangun) |
| `nfts`, `1th`, `2th`, `4th`–`9th`.my.id | lihat [TEMA-SITUS.md](TEMA-SITUS.md) | repo `axto` (belum dipindah) |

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
