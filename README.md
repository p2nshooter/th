# th — AXTO NFT websites 1th–9th.my.id and rebuy.my.id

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
