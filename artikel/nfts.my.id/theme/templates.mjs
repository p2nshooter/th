// NFTS — "Studio malam" (the night studio).
//
// A sketchbook lying open in a quiet studio after dark: an easel whose canvas
// draws its own brush stroke, a palette whose paint dots breathe, a phone that
// takes a picture with a soft flash, and a designer's grid fading in and out.
// Ink indigo, canvas cream, vermilion, teal and saffron. Every class here
// (kv-, swatch-, easel-) belongs to NFTS alone.

const ICONS = {
  pena: `<path d="M10 38l4-12 18-18 8 8-18 18z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 26l8 8M28 12l8 8" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="36" r="2" fill="currentColor"/>`,
  lensa: `<rect x="8" y="12" width="32" height="26" rx="5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="24" cy="25" r="7.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M17 12l3-4h8l3 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="34" cy="17" r="1.6" fill="currentColor"/>`,
  grid: `<rect x="8" y="8" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8 20h32M20 8v32" stroke="currentColor" stroke-width="2"/><circle cx="30" cy="30" r="5" fill="currentColor" opacity=".8"/>`,
  pensil: `<path d="M12 36l2-8 20-20 6 6-20 20z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 12l6 6" stroke="currentColor" stroke-width="2.2"/><path d="M8 42c8-2 14 2 22 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  perisai: `<path d="M24 6l15 6v10c0 10-6 17-15 20-9-3-15-10-15-20V12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><text x="24" y="30" text-anchor="middle" font-size="14" font-family="sans-serif" font-weight="700" fill="currentColor">©</text>`,
  bingkai: `<rect x="7" y="9" width="34" height="30" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="13" y="15" width="22" height="18" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14 31l6-7 4 4 3-3 7 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.pena}</svg>`;

/** The colour of each section, in the order of site.json. */
const HUES = ["#e4572e", "#1f9e89", "#f2b134", "#5b5bd6", "#d6457a", "#3f8fd2"];
const hue = (ctx, c) => HUES[Math.max(0, ctx.categories.findIndex((x) => x.slug === c.slug)) % HUES.length];

/** The NFTS mark: four paint chips, one letter each. */
const mark = () => `<svg class="kv-mark__chips" viewBox="0 0 88 24" width="88" height="24" aria-hidden="true" focusable="false">
  ${["N", "F", "T", "S"].map((l, i) => `<rect x="${i * 22}" y="0" width="20" height="24" rx="4" fill="${HUES[i]}"/><text x="${i * 22 + 10}" y="17" text-anchor="middle" font-family="Unbounded, sans-serif" font-size="13" font-weight="800" fill="#1d1b3a">${l}</text>`).join("")}
</svg>`;

/** The hero: an easel drawing its own stroke, a breathing palette, a phone flash and a design grid. */
const studio = () => `<svg class="easel-scene" viewBox="0 0 560 440" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="kvNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1b3a"/><stop offset="1" stop-color="#2e2a5c"/></linearGradient>
    <radialGradient id="kvLamp" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#ffe7b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7b0" stop-opacity="0"/></radialGradient>
    <linearGradient id="kvStroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e4572e"/><stop offset=".5" stop-color="#f2b134"/><stop offset="1" stop-color="#1f9e89"/></linearGradient>
  </defs>
  <rect width="560" height="440" rx="28" fill="url(#kvNight)"/>
  <circle cx="280" cy="90" r="220" fill="url(#kvLamp)"/>
  <g class="easel-grid" stroke="#8d88d8" stroke-width="1" opacity=".35">
    ${Array.from({ length: 7 }, (_, i) => `<path d="M${40 + i * 80} 30V410"/>`).join("")}
    ${Array.from({ length: 6 }, (_, i) => `<path d="M30 ${50 + i * 72}H530"/>`).join("")}
  </g>
  <g class="easel-stand" stroke="#c9a46a" stroke-width="7" stroke-linecap="round">
    <path d="M200 400L262 70M360 400L298 70M280 60V420"/><path d="M214 330H346" stroke-width="6"/>
  </g>
  <rect x="176" y="96" width="208" height="232" rx="6" fill="#f6f1e7" stroke="#e6dcc6" stroke-width="4"/>
  <circle class="easel-sun" cx="320" cy="150" r="24" fill="#f2b134"/>
  <path d="M188 300c30-40 56-52 84-40s52 2 80-30l20-20v108H188z" fill="#1f9e89" opacity=".85"/>
  <path class="easel-stroke" d="M196 240c40-50 70 10 104-20s46-50 72-30" fill="none" stroke="url(#kvStroke)" stroke-width="12" stroke-linecap="round" pathLength="1"/>
  <g class="easel-brush"><path d="M372 190l52-64" stroke="#c9a46a" stroke-width="7" stroke-linecap="round"/><path d="M366 198l10-12 6 5-10 12z" fill="#e4572e"/></g>
  <g class="easel-palette" transform="translate(52 300)">
    <path d="M0 40c0-30 40-48 82-44 40 4 62 26 54 44-6 14-26 8-32 20-6 14-30 22-60 16C14 72 0 60 0 40z" fill="#e6dcc6"/>
    <circle cx="96" cy="44" r="8" fill="#2e2a5c"/>
    ${[["#e4572e", 26, 30], ["#f2b134", 50, 18], ["#1f9e89", 78, 16], ["#5b5bd6", 30, 54], ["#d6457a", 58, 58]].map(([c, x, y], i) => `<circle class="easel-dot" style="--d:${i * 0.35}s" cx="${x}" cy="${y}" r="9" fill="${c}"/>`).join("")}
  </g>
  <g class="easel-phone" transform="translate(420 270)">
    <rect width="70" height="128" rx="14" fill="#14122b" stroke="#8d88d8" stroke-width="3"/>
    <rect x="7" y="16" width="56" height="94" rx="6" fill="#2e2a5c"/>
    <circle cx="35" cy="63" r="16" fill="none" stroke="#f6f1e7" stroke-width="2.5"/><circle cx="35" cy="63" r="6" fill="#f6f1e7"/>
    <rect class="easel-flash" x="7" y="16" width="56" height="94" rx="6" fill="#fff"/>
  </g>
  <g class="easel-stars" fill="#f6f1e7">${Array.from({ length: 14 }, (_, i) => `<circle style="--d:${((i * 0.37) % 2.6).toFixed(2)}s" cx="${(i * 89) % 520 + 20}" cy="${(i * 41) % 60 + 18}" r="${(0.8 + (i % 3) * 0.5).toFixed(1)}"/>`).join("")}</g>
</svg>`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="kv kv--${kind}">
<a class="kv-skip" href="#isi">Skip to content</a>
<header class="kv-head">
  <div class="kv-head__in">
    <a class="kv-mark" href="/" aria-label="${esc(site.name)} — home">${mark()}<span class="kv-mark__long">${esc(site.expansion)}</span></a>
    <button class="kv-toggle" type="button" aria-expanded="false" aria-controls="kv-nav" aria-label="Open menu"><span class="kv-toggle__bars" aria-hidden="true"></span><span class="kv-toggle__word">Menu</span></button>
    <nav id="kv-nav" class="kv-nav" aria-label="Main menu">
      <ul class="kv-nav__rubrik">${categories.map((c) => `<li><a href="${c.url}" style="--hue:${hue(ctx, c)}">${esc(c.name)}</a></li>`).join("")}</ul>
      <ul class="kv-nav__info">${site.menu.map((m) => `<li><a href="${m.href}"${m.promo ? ' class="kv-nav__promo"' : ""}>${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
</header>
<main id="isi">
${body}
</main>
<footer class="kv-foot">
  <div class="kv-foot__in">
    <section class="kv-foot__brand">
      ${mark()}
      <p class="kv-foot__long">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
      <p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    </section>
    <nav aria-label="Sections">
      <p class="kv-foot__title">Sections</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="Site information">
      <p class="kv-foot__title">Information</p>
      <ul>${[...site.menu.filter((m) => !site.legal.some((l) => l.href === m.href)), ...site.legal].map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="kv-foot__note">© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)} · <span>Art education content for a general audience; respect every creator's copyright.</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A swatch card: a coloured strip in the section's hue, title, summary, reading time. */
const swatch = (ctx, a, extra = "") => `<article class="swatch ${extra}" style="--hue:${hue(ctx, a.cat)}">
  <a class="swatch__link" href="${a.url}">
    <span class="swatch__strip" aria-hidden="true"></span>
    <span class="swatch__cat">${icon(a.cat.icon, "swatch__icon")}<span>${ctx.esc(a.cat.name)}</span></span>
    <h3 class="swatch__title">${ctx.esc(a.title)}</h3>
    <p class="swatch__sum">${ctx.esc(a.description)}</p>
    <span class="swatch__foot"><span>${a.minutes}</span> <span>min read</span> <span class="swatch__arrow" aria-hidden="true">→</span></span>
  </a>
</article>`;

const empty = () => `<div class="kv-empty"><p class="kv-empty__title">Our first articles are being prepared by the editors.</p><p>In the meantime, get to know us and how we write.</p><p class="kv-empty__links"><a class="kv-btn kv-btn--ghost" href="/about/">About Us</a> <a class="kv-btn kv-btn--ghost" href="/editorial-guidelines/">Editorial Guidelines</a></p></div>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [first, second, third, ...rest] = articles;
  const body = `
<section class="kv-hero">
  <div class="kv-hero__text">
    <p class="kv-kicker">A magazine of art &amp; creativity</p>
    <h1 class="kv-hero__title">Create with <em>reason</em>, stay patient with <em>technique</em></h1>
    <p class="kv-hero__lead">${esc(site.tagline)}.</p>
    <p class="kv-hero__intro">${esc(site.description)}</p>
    <p class="kv-hero__buttons">${first ? `<a class="kv-btn" href="${first.url}">Start reading</a>` : `<a class="kv-btn" href="${categories[0].url}">See the sections</a>`}<a class="kv-btn kv-btn--ghost" href="/about/">About Us</a></p>
  </div>
  <figure class="kv-hero__art">${studio()}</figure>
</section>

<section class="kv-picks" aria-labelledby="kv-picks-t">
  <header class="kv-heading"><p class="kv-kicker">From the editors' desk</p><h2 id="kv-picks-t">Picks worth reading</h2></header>
  ${first ? `<div class="kv-picks__grid">${swatch(ctx, first, "swatch--wide")}${[second, third].filter(Boolean).map((a) => swatch(ctx, a)).join("")}</div>` : empty()}
</section>

<section class="kv-rubrik" aria-labelledby="kv-rubrik-t">
  <header class="kv-heading"><p class="kv-kicker">Six sections</p><h2 id="kv-rubrik-t">What would you like to learn today?</h2></header>
  <ul class="kv-rubrik__grid">
    ${categories.map((c) => `<li><a class="kv-chip" href="${c.url}" style="--hue:${hue(ctx, c)}">
      <span class="kv-chip__icon">${icon(c.icon)}</span>
      <span class="kv-chip__name">${esc(c.name)}</span>
      <span class="kv-chip__desc">${esc(c.description)}</span>
      <span class="kv-chip__count"><span>Articles:</span> <b>${c.articles.length}</b></span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

${rest.length ? `<section class="kv-latest" aria-labelledby="kv-latest-t">
  <header class="kv-heading"><p class="kv-kicker">Just published</p><h2 id="kv-latest-t">Latest articles</h2></header>
  <div class="kv-grid">${rest.slice(0, 12).map((a) => swatch(ctx, a)).join("\n  ")}</div>
</section>` : ""}

<section class="kv-promise" aria-labelledby="kv-promise-t">
  <div class="kv-promise__in">
    <h2 id="kv-promise-t">How we write</h2>
    <ul>
      <li><strong>Practical.</strong> <span>Every guide has steps you can try straight away with tools that are easy to find.</span></li>
      <li><strong>Respect for creators.</strong> <span>We give credit, explain licences and never use other people's work without permission.</span></li>
      <li><strong>Checked twice.</strong> <span>Facts and technical terms are checked against official sources and updated when things change.</span></li>
    </ul>
    <p><a class="kv-btn kv-btn--light" href="/editorial-guidelines/">Read our editorial guidelines</a></p>
  </div>
</section>

${articles.length ? `<section class="kv-archive" aria-labelledby="kv-archive-t">
  <header class="kv-heading"><p class="kv-kicker">The whole library</p><h2 id="kv-archive-t">All articles by section</h2></header>
  <div class="kv-archive__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ol>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ol></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name} — ${site.tagline}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const body = `
<header class="kv-cathead" style="--hue:${hue(ctx, c)}">
  <nav class="kv-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(c.name)}</span></nav>
  <span class="kv-cathead__icon">${icon(c.icon)}</span>
  <h1>${esc(c.name)}</h1>
  <p class="kv-cathead__desc">${esc(c.description)}</p>
  <p class="kv-cathead__count"><span>Articles:</span> <b>${c.articles.length}</b></p>
</header>
<section class="kv-latest kv-latest--cat">
  ${c.articles.length ? `<div class="kv-grid">${c.articles.map((a) => swatch(ctx, a)).join("\n  ")}</div>` : empty()}
</section>`;
  return layout(
    ctx,
    {
      title: `${c.name}: art and creativity guides`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "cat"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="kv-story" style="--hue:${hue(ctx, a.cat)}">
  <header class="kv-story__head">
    <nav class="kv-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <h1 class="kv-story__title">${esc(a.title)}</h1>
    <p class="kv-story__lead">${esc(a.description)}</p>
    <p class="kv-story__meta"><span>By</span> <a href="/about/">${esc(site.author)}</a> · <time datetime="${a.date}">${a.dateLabel}</time>${a.updated !== a.date ? ` · <span>Updated</span> <time datetime="${a.updated}">${a.updatedLabel}</time>` : ""} · <span>${a.minutes}</span> <span>min read</span></p>
  </header>
  <div class="kv-story__body">
    ${toc.length > 2 ? `<nav class="kv-toc" aria-label="In this article"><p class="kv-toc__title">In this article</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="kv-prose">
${a.html}
      <aside class="kv-note"><p><strong>Editor's note.</strong> <span>Results depend on your tools, materials and practice. If you use someone else's artwork, photo or font, check its licence and give credit.</span></p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="kv-latest kv-latest--next" aria-labelledby="kv-next-t">
  <header class="kv-heading"><p class="kv-kicker">Keep creating</p><h2 id="kv-next-t">Related reading</h2></header>
  <div class="kv-grid">${a.related.map((r) => swatch(ctx, r)).join("")}</div>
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
    "story"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const body = `
<article class="kv-story kv-story--page">
  <header class="kv-story__head">
    <nav class="kv-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(p.title)}</span></nav>
    <h1 class="kv-story__title">${esc(p.title)}</h1>
    ${p.updated ? `<p class="kv-story__meta"><span>Last reviewed</span> <time datetime="${p.updated}">${ctx.fmtDate(p.updated)}</time></p>` : ""}
  </header>
  <div class="kv-story__body kv-story__body--single"><div class="kv-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="kv-lost">
  <p class="kv-lost__code">404</p>
  <h1>This canvas is still blank</h1>
  <p>The page you are looking for is not on NFTS. One of these sections may help:</p>
  <ul class="kv-rubrik__grid">${ctx.categories.map((c) => `<li><a class="kv-chip" href="${c.url}" style="--hue:${hue(ctx, c)}"><span class="kv-chip__icon">${icon(c.icon)}</span><span class="kv-chip__name">${ctx.esc(c.name)}</span></a></li>`).join("")}</ul>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you are looking for is not on NFTS. Go back to the home page or choose one of the art and creativity sections.", path: "/404.html", noindex: true }, body, "lost");
}
