// REBUY — "Lapak yang rapi" (the tidy second-hand stall).
//
// A well-kept preloved shop under a striped awning: wooden shelves with a
// jacket, a lamp and a radio, a price tag swinging on its string, a magnifier
// sweeping across the stitching, and the circular arrows of a thing that gets
// a second life. Kraft paper, forest green, terracotta, mustard and charcoal.
// Every class here (lk-, tag-, shelf-) belongs to REBUY alone.

const ICONS = {
  tas: `<path d="M10 18h28l-2 22H12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 18v-4a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M19 28l4 4 7-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  kaca: `<circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M28 28l11 11" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M15 17a6 6 0 0 1 6-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  kunci: `<path d="M30 8a9 9 0 0 0-8 12L9 33a3 3 0 0 0 4 4l13-13a9 9 0 0 0 12-8l-5 5-5-1-1-5z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>`,
  perisai: `<path d="M24 6l15 6v10c0 10-6 17-15 20-9-3-15-10-15-20V12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 24l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  celengan: `<path d="M9 26c0-8 7-13 16-13 8 0 14 4 15 9h3v7h-4l-3 5v5h-5v-3h-9v3h-5v-6c-5-2-8-4-8-7z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M20 13l3-5 3 5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="33" cy="23" r="1.6" fill="currentColor"/>`,
  putar: `<path d="M36 18a14 14 0 0 0-24-2M12 30a14 14 0 0 0 24 2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M12 9v7h7M36 39v-7h-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.tas}</svg>`;

const TINTS = ["#2f5d50", "#c8553d", "#b7861a", "#4f6d8f", "#7a5c3e", "#3f7d5c"];
const tint = (ctx, c) => TINTS[Math.max(0, ctx.categories.findIndex((x) => x.slug === c.slug)) % TINTS.length];

/** The REBUY mark: a price tag with a circular arrow. */
const mark = () => `<svg class="lk-mark__tag" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">
  <path d="M6 8h20l16 16-18 18L6 26z" fill="#e0a526" stroke="#2b2a28" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="14" cy="16" r="3.4" fill="#efe4d2" stroke="#2b2a28" stroke-width="2"/>
  <path d="M30 24a6 6 0 1 1-6-6" fill="none" stroke="#2b2a28" stroke-width="2.4" stroke-linecap="round"/><path d="M23 14l2 4-4 1" fill="none" stroke="#2b2a28" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/** The awning stripe at the top of the page. */
const awning = () => `<div class="lk-awning" aria-hidden="true"><svg viewBox="0 0 240 24" preserveAspectRatio="none" focusable="false">${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 20} 0h20v14a10 10 0 0 1-20 0z" fill="${i % 2 ? "#efe4d2" : "#2f5d50"}"/>`).join("")}</svg></div>`;

/** The hero: shelves of preloved things, a swinging tag, a sweeping magnifier, circular arrows. */
const stall = () => `<svg class="shelf-scene" viewBox="0 0 560 440" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="lkWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ecdb"/><stop offset="1" stop-color="#e8d7bb"/></linearGradient>
    <linearGradient id="lkWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b6b43"/><stop offset="1" stop-color="#7a5232"/></linearGradient>
    <radialGradient id="lkGlass" cx=".4" cy=".35"><stop offset="0" stop-color="#ffffff" stop-opacity=".7"/><stop offset="1" stop-color="#cfe3dc" stop-opacity=".25"/></radialGradient>
  </defs>
  <rect width="560" height="440" rx="26" fill="url(#lkWall)"/>
  <g>${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 40} 0h40v34a20 20 0 0 1-40 0z" fill="${i % 2 ? "#efe4d2" : "#2f5d50"}"/>`).join("")}</g>
  <rect x="40" y="200" width="480" height="14" rx="4" fill="url(#lkWood)"/>
  <rect x="40" y="330" width="480" height="14" rx="4" fill="url(#lkWood)"/>
  <g class="shelf-lamp"><path d="M90 196v-56" stroke="#2b2a28" stroke-width="5"/><path d="M62 140h56l-12-40H74z" fill="#e0a526" stroke="#2b2a28" stroke-width="3" stroke-linejoin="round"/><ellipse cx="90" cy="198" rx="26" ry="5" fill="#2b2a28"/><path class="shelf-glow" d="M62 140L40 196h100l-22-56z" fill="#ffe39a" opacity=".35"/></g>
  <g transform="translate(180 120)"><rect width="110" height="76" rx="12" fill="#c8553d" stroke="#2b2a28" stroke-width="3"/><circle cx="34" cy="38" r="20" fill="#efe4d2" stroke="#2b2a28" stroke-width="3"/>${Array.from({ length: 4 }, (_, i) => `<path d="M68 ${22 + i * 10}h28" stroke="#2b2a28" stroke-width="3" stroke-linecap="round"/>`).join("")}<path d="M20 0l30-26" stroke="#2b2a28" stroke-width="3"/></g>
  <g class="shelf-jacket" transform="translate(340 92)">
    <path d="M60 0a10 10 0 1 1 10 10" fill="none" stroke="#2b2a28" stroke-width="3"/><path d="M70 10L20 30h100z" fill="none" stroke="#2b2a28" stroke-width="3"/>
    <path d="M30 30h80l16 70-18 4v100H32V104l-18-4z" fill="#2f5d50" stroke="#2b2a28" stroke-width="3" stroke-linejoin="round"/>
    <path class="shelf-seam" d="M70 32v170" stroke="#efe4d2" stroke-width="2.5" stroke-dasharray="6 6"/>
    <circle cx="60" cy="70" r="3" fill="#e0a526"/><circle cx="60" cy="100" r="3" fill="#e0a526"/><circle cx="60" cy="130" r="3" fill="#e0a526"/>
  </g>
  <g class="tag-swing" style="transform-origin:410px 196px">
    <path d="M410 196l18 40" stroke="#2b2a28" stroke-width="2"/>
    <g transform="translate(408 232) rotate(20)"><path d="M0 0h52l14 16-14 16H0z" fill="#e0a526" stroke="#2b2a28" stroke-width="2.5" stroke-linejoin="round"/><circle cx="54" cy="16" r="3.4" fill="#efe4d2" stroke="#2b2a28" stroke-width="1.6"/><path d="M10 12h28M10 20h20" stroke="#2b2a28" stroke-width="2.6" stroke-linecap="round"/></g>
  </g>
  <g transform="translate(70 252)"><rect width="70" height="78" rx="6" fill="#4f6d8f" stroke="#2b2a28" stroke-width="3"/><rect x="10" y="10" width="50" height="34" rx="4" fill="#cfe3dc"/><circle cx="35" cy="60" r="8" fill="#efe4d2" stroke="#2b2a28" stroke-width="2"/></g>
  <g transform="translate(170 264)"><path d="M0 66h90V20H0z" fill="#efe4d2" stroke="#2b2a28" stroke-width="3"/><path d="M0 20l45-20 45 20" fill="#7a5c3e" stroke="#2b2a28" stroke-width="3" stroke-linejoin="round"/><path d="M20 40h50" stroke="#c8553d" stroke-width="4"/></g>
  <g transform="translate(40 -168)"><g class="shelf-loop" style="transform-origin:470px 290px"><path d="M496 282a26 26 0 0 0-48-8M444 298a26 26 0 0 0 48 8" fill="none" stroke="#2f5d50" stroke-width="7" stroke-linecap="round"/><path d="M446 262v14h14M494 318v-14h-14" fill="none" stroke="#2f5d50" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></g>
  <g class="shelf-lens"><circle cx="300" cy="300" r="34" fill="url(#lkGlass)" stroke="#2b2a28" stroke-width="6"/><path d="M324 324l34 34" stroke="#2b2a28" stroke-width="10" stroke-linecap="round"/></g>
  <rect x="40" y="380" width="480" height="30" rx="8" fill="#2b2a28" opacity=".08"/>
</svg>`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="lk lk--${kind}">
<a class="lk-skip" href="#isi">Skip to content</a>
${awning()}
<header class="lk-head">
  <div class="lk-head__in">
    <a class="lk-mark" href="/" aria-label="${esc(site.name)} — home page">${mark()}<span class="lk-mark__text"><span class="lk-mark__word">${esc(site.name)}</span><span class="lk-mark__long">${esc(site.expansion)}</span></span></a>
    <button class="lk-toggle" type="button" aria-expanded="false" aria-controls="lk-nav" aria-label="Open menu"><span class="lk-toggle__lines" aria-hidden="true"><i></i><i></i><i></i></span><span>Aisles</span></button>
    <nav id="lk-nav" class="lk-nav" aria-label="Main navigation">
      <ul class="lk-nav__aisles">${categories.map((c) => `<li><a href="${c.url}" style="--tint:${tint(ctx, c)}">${icon(c.icon, "lk-nav__icon")}<span>${esc(c.name)}</span></a></li>`).join("")}</ul>
      <ul class="lk-nav__more">${site.menu.map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
</header>
<main id="isi">
${body}
</main>
<footer class="lk-foot">
  <div class="lk-foot__in">
    <section class="lk-foot__about">
      <p class="lk-foot__brand">${mark()}<span>${esc(site.name)}</span></p>
      <p class="lk-foot__long">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
      <p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    </section>
    <nav aria-label="Topic aisles">
      <p class="lk-foot__title">Topic aisles</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="About the site">
      <p class="lk-foot__title">About the site</p>
      <ul>${[...site.menu.filter((m) => !site.legal.some((l) => l.href === m.href)), ...site.legal].map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="lk-foot__note">© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)} · <span>General information for consumers, not legal or other professional advice.</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A price-tag card: punched hole, aisle label, title, summary, reading time. */
const tag = (ctx, a, extra = "") => `<article class="tag ${extra}" style="--tint:${tint(ctx, a.cat)}">
  <a class="tag__link" href="${a.url}">
    <span class="tag__hole" aria-hidden="true"></span>
    <span class="tag__aisle">${icon(a.cat.icon, "tag__icon")}<span>${ctx.esc(a.cat.name)}</span></span>
    <h3 class="tag__title">${ctx.esc(a.title)}</h3>
    <p class="tag__sum">${ctx.esc(a.description)}</p>
    <span class="tag__foot"><span>Reading time</span> <b>${a.minutes}</b> <span>min</span><span class="tag__go" aria-hidden="true">↗</span></span>
  </a>
</article>`;

const soon = () => `<div class="lk-soon"><p class="lk-soon__title">Our first articles are being prepared by the editors.</p><p>Our shelves are still being arranged. While you wait, read who we are and how we write.</p><p class="lk-soon__links"><a class="lk-btn lk-btn--line" href="/about/">About Us</a> <a class="lk-btn lk-btn--line" href="/editorial-guidelines/">Editorial Guidelines</a></p></div>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [first, second, third, ...rest] = articles;
  const body = `
<section class="lk-hero">
  <div class="lk-hero__text">
    <p class="lk-label">Smart shopping &amp; preloved goods</p>
    <h1 class="lk-hero__title">Check first, <span>care for it longer</span>, shop with peace of mind</h1>
    <p class="lk-hero__lead">${esc(site.tagline)}.</p>
    <p class="lk-hero__intro">${esc(site.description)}</p>
    <p class="lk-hero__buttons">${first ? `<a class="lk-btn" href="${first.url}">Start here</a>` : `<a class="lk-btn" href="${categories[0].url}">Browse the aisles</a>`}<a class="lk-btn lk-btn--line" href="/about/">About Us</a></p>
  </div>
  <figure class="lk-hero__art">${stall()}</figure>
</section>

<section class="lk-aisles" aria-labelledby="lk-aisles-t">
  <header class="lk-heading"><p class="lk-label">Six aisles</p><h2 id="lk-aisles-t">Choose the aisle you want to explore</h2></header>
  <ul class="lk-aisles__grid">
    ${categories.map((c, i) => `<li><a class="lk-aisle" href="${c.url}" style="--tint:${tint(ctx, c)}">
      <span class="lk-aisle__no">${String(i + 1).padStart(2, "0")}</span>
      <span class="lk-aisle__icon">${icon(c.icon)}</span>
      <span class="lk-aisle__name">${esc(c.name)}</span>
      <span class="lk-aisle__desc">${esc(c.description)}</span>
      <span class="lk-aisle__count"><span>Articles:</span> <b>${c.articles.length}</b></span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

<section class="lk-shelf" aria-labelledby="lk-shelf-t">
  <header class="lk-heading"><p class="lk-label">Front window</p><h2 id="lk-shelf-t">Featured reading</h2></header>
  ${first ? `<div class="lk-shelf__grid">${tag(ctx, first, "tag--big")}${[second, third].filter(Boolean).map((a) => tag(ctx, a)).join("")}</div>` : soon()}
</section>

<section class="lk-checklist" aria-labelledby="lk-check-t">
  <div class="lk-checklist__in">
    <h2 id="lk-check-t">Three questions before you pay</h2>
    <ol>
      <li><strong>Do I really need it?</strong> <span>Put the purchase off for one night. If it still feels necessary tomorrow, go ahead.</span></li>
      <li><strong>Have I checked it?</strong> <span>See it in person, test that it works, and ask for proof of purchase or a warranty card if there is one.</span></li>
      <li><strong>Can this item be maintained and repaired?</strong> <span>Items whose spare parts are easy to find usually save money in the long run.</span></li>
    </ol>
    <p><a class="lk-btn lk-btn--sun" href="/editorial-guidelines/">How we put our guides together</a></p>
  </div>
</section>

${rest.length ? `<section class="lk-shelf" aria-labelledby="lk-new-t">
  <header class="lk-heading"><p class="lk-label">New on the shelf</p><h2 id="lk-new-t">Latest articles</h2></header>
  <div class="lk-grid">${rest.slice(0, 12).map((a) => tag(ctx, a)).join("\n  ")}</div>
</section>` : ""}

${articles.length ? `<section class="lk-index" aria-labelledby="lk-index-t">
  <header class="lk-heading"><p class="lk-label">Full list</p><h2 id="lk-index-t">All articles by aisle</h2></header>
  <div class="lk-index__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ul>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ul></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name} — ${site.tagline}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const body = `
<header class="lk-cathead" style="--tint:${tint(ctx, c)}">
  <nav class="lk-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span>${esc(c.name)}</span></nav>
  <div class="lk-cathead__row"><span class="lk-cathead__icon">${icon(c.icon)}</span><h1>${esc(c.name)}</h1></div>
  <p class="lk-cathead__desc">${esc(c.description)}</p>
  <p class="lk-cathead__count"><span>Articles:</span> <b>${c.articles.length}</b></p>
</header>
<section class="lk-shelf">
  ${c.articles.length ? `<div class="lk-grid">${c.articles.map((a) => tag(ctx, a)).join("\n  ")}</div>` : soon()}
</section>`;
  return layout(
    ctx,
    {
      title: `${c.name}: smart shopping tips`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "aisle"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="lk-read" style="--tint:${tint(ctx, a.cat)}">
  <header class="lk-read__head">
    <nav class="lk-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <h1 class="lk-read__title">${esc(a.title)}</h1>
    <p class="lk-read__lead">${esc(a.description)}</p>
    <p class="lk-read__meta"><span>Written by</span> <a href="/about/">${esc(site.author)}</a> · <time datetime="${a.date}">${a.dateLabel}</time>${a.updated !== a.date ? ` · <span>Updated</span> <time datetime="${a.updated}">${a.updatedLabel}</time>` : ""} · <span>Reading time</span> <b>${a.minutes}</b> <span>min</span></p>
  </header>
  <div class="lk-read__body">
    ${toc.length > 2 ? `<details class="lk-toc" open><summary>Contents</summary><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></details>` : ""}
    <div class="lk-prose">
${a.html}
      <aside class="lk-note"><p><strong>Worth remembering.</strong> <span>The condition of second-hand goods, shop policies and warranty rules all vary. Keep your proof of purchase and check the seller's terms before you pay.</span></p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="lk-shelf" aria-labelledby="lk-more-t">
  <header class="lk-heading"><p class="lk-label">Still at the stall</p><h2 id="lk-more-t">Read also</h2></header>
  <div class="lk-grid">${a.related.map((r) => tag(ctx, r)).join("")}</div>
</section>` : ""}`;
  return layout(
    ctx,
    {
      title: a.title,
      description: a.description,
      path: a.url,
      type: "article",
      jsonld: [
        ctx.crumbs([{ name: "Home", path: "/" }, { name: a.cat.name, path: a.cat.url }, { name: a.title, path: a.url }]),
        {
          "@type": "Article",
          headline: a.title,
          description: a.description,
          datePublished: a.date,
          dateModified: a.updated,
          inLanguage: site.lang,
          wordCount: a.words,
          articleSection: a.cat.name,
          author: { "@type": "Organization", name: site.author, url: `${base}/about/` },
          publisher: { "@id": `${base}/#org` },
          mainEntityOfPage: `${base}${a.url}`,
        },
      ],
    },
    body,
    "read"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const body = `
<article class="lk-read lk-read--page">
  <header class="lk-read__head">
    <nav class="lk-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span>${esc(p.title)}</span></nav>
    <h1 class="lk-read__title">${esc(p.title)}</h1>
    ${p.updated ? `<p class="lk-read__meta"><span>Last reviewed</span> <time datetime="${p.updated}">${ctx.fmtDate(p.updated)}</time></p>` : ""}
  </header>
  <div class="lk-read__body lk-read__body--single"><div class="lk-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="lk-lost">
  <p class="lk-lost__code">404</p>
  <h1>This item is no longer on the shelf</h1>
  <p>The page you are looking for is not on REBUY. Please choose one of these aisles:</p>
  <ul class="lk-aisles__grid">${ctx.categories.map((c, i) => `<li><a class="lk-aisle" href="${c.url}" style="--tint:${tint(ctx, c)}"><span class="lk-aisle__no">${String(i + 1).padStart(2, "0")}</span><span class="lk-aisle__icon">${icon(c.icon)}</span><span class="lk-aisle__name">${ctx.esc(c.name)}</span></a></li>`).join("")}</ul>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you are looking for is not on REBUY. Go back to the home page or browse the smart shopping and preloved aisles.", path: "/404.html", noindex: true }, body, "lost");
}
