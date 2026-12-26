// REPAY — "Buku kas keluarga" (the family cash book).
//
// A ruled household ledger on the kitchen table: navy ink, a red margin line,
// ticks drawn in one by one beside each paid instalment, a staircase of debt
// bars that shrinks month by month, coins dropping into a savings jar and a
// small shield for the OJK check. Ledger cream, ink navy, mint, coral and a
// soft gold. Every class here (kas-, slip-, jar-) belongs to REPAY alone.

const ICONS = {
  buku: `<rect x="9" y="7" width="30" height="34" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 7v34" stroke="currentColor" stroke-width="2.4"/><path d="M20 16h13M20 23h13M20 30h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  tangga: `<path d="M8 12h8v8h8v8h8v8h8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M30 10l8 0 0 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 10L26 22" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  toples: `<path d="M15 10h18v5c4 2 6 5 6 9v13a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V24c0-4 2-7 6-9z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 6h22" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="24" cy="33" rx="7" ry="3" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="24" cy="28" rx="7" ry="3" fill="none" stroke="currentColor" stroke-width="2"/>`,
  perisai: `<path d="M24 6l15 6v10c0 10-6 17-15 20-9-3-15-10-15-20V12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 15v11M24 31v1" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`,
  kompas: `<circle cx="24" cy="24" r="16" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M30 18l-4 10-8 4 4-10z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="24" r="1.8" fill="currentColor"/>`,
  celengan: `<path d="M9 26c0-8 7-13 16-13 8 0 14 4 15 9h3v7h-4l-3 5v5h-5v-3h-9v3h-5v-6c-5-2-8-4-8-7z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M21 13h8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="33" cy="23" r="1.6" fill="currentColor"/>`,
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.buku}</svg>`;

const INKS = ["#12355b", "#1f8a70", "#c2410c", "#7c3aed", "#b45309", "#0e7490"];
const ink = (ctx, c) => INKS[Math.max(0, ctx.categories.findIndex((x) => x.slug === c.slug)) % INKS.length];

/** The REPAY mark: a ledger page with a tick and a downward step. */
const mark = () => `<svg class="kas-mark__svg" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">
  <rect x="4" y="4" width="40" height="40" rx="10" fill="#12355b"/>
  <path d="M12 4v40" stroke="#e4572e" stroke-width="2.2"/>
  <path d="M17 15h20M17 24h20M17 33h20" stroke="#f7f4ec" stroke-width="1.6" opacity=".35"/>
  <path d="M18 23l5 5 11-12" fill="none" stroke="#f2b134" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/** The hero: a family cash book with ticks, a shrinking debt staircase and a filling savings jar. */
const ledger = () => `<svg class="kas-scene" viewBox="0 0 600 440" role="img" aria-label="Illustration of a family cash book: instalments ticked off one by one, the debt left going down and a savings jar filling with coins" focusable="false">
  <defs>
    <linearGradient id="kasDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbe6f1"/><stop offset="1" stop-color="#c7d6e6"/></linearGradient>
    <linearGradient id="kasGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset=".5" stop-color="#e8f3ef" stop-opacity=".35"/><stop offset="1" stop-color="#ffffff" stop-opacity=".6"/></linearGradient>
    <clipPath id="kasJarClip"><path d="M478 214h72v10c10 6 14 14 14 24v92a14 14 0 0 1-14 14h-72a14 14 0 0 1-14-14v-92c0-10 4-18 14-24z"/></clipPath>
  </defs>
  <rect width="600" height="440" rx="28" fill="url(#kasDesk)"/>
  <g opacity=".5">${Array.from({ length: 9 }, (_, i) => `<circle cx="${40 + i * 66}" cy="408" r="2" fill="#12355b"/>`).join("")}</g>
  <g transform="translate(34 46) rotate(-3 210 170)">
    <path d="M14 20h190v320H14a10 10 0 0 1-10-10V30a10 10 0 0 1 10-10z" fill="#12355b"/>
    <path d="M20 14h184v320H20z" fill="#f7f4ec" stroke="#9fb3c8" stroke-width="1.5"/>
    <path d="M204 14h196v320H204z" fill="#fbf9f3" stroke="#9fb3c8" stroke-width="1.5"/>
    <path d="M204 14v320" stroke="#7f95ab" stroke-width="2"/>
    <g stroke="#bcd0e4" stroke-width="1.2">${Array.from({ length: 12 }, (_, i) => `<path d="M24 ${58 + i * 23}h176M208 ${58 + i * 23}h188"/>`).join("")}</g>
    <path d="M52 18v312" stroke="#e4572e" stroke-width="1.6" opacity=".7"/>
    <text x="64" y="46" font-family="Hepta Slab, Georgia, serif" font-size="17" font-weight="700" fill="#12355b">Instalments</text>
    <g font-family="Be Vietnam Pro, system-ui, sans-serif" font-size="12.5" fill="#33475b">
      <text x="64" y="77">January</text><text x="64" y="100">February</text><text x="64" y="123">March</text><text x="64" y="146">April</text><text x="64" y="169">May</text><text x="64" y="192">June</text>
    </g>
    <g class="kas-ticks" fill="none" stroke="#1f8a70" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
      ${[0, 1, 2, 3, 4, 5].map((i) => `<path class="kas-tick kas-tick--${i + 1}" pathLength="1" d="M160 ${70 + i * 23}l6 6 12-13"/>`).join("")}
    </g>
    <path d="M64 226h120" stroke="#12355b" stroke-width="1.4" stroke-dasharray="4 4"/>
    <text x="64" y="252" font-family="Hepta Slab, Georgia, serif" font-size="13" fill="#12355b">Emergency fund</text>
    <rect x="64" y="262" width="120" height="12" rx="6" fill="#dbe6f1"/>
    <rect class="kas-fill" x="64" y="262" width="120" height="12" rx="6" fill="#f2b134"/>
    <text x="222" y="46" font-family="Hepta Slab, Georgia, serif" font-size="17" font-weight="700" fill="#12355b">Debt left</text>
    <path d="M224 292h160" stroke="#12355b" stroke-width="2"/>
    <g class="kas-stairs">
      ${[118, 100, 82, 64, 46, 28].map((h, i) => `<rect class="kas-bar kas-bar--${i + 1}" x="${230 + i * 26}" y="${292 - h * 1.8}" width="18" height="${h * 1.8}" rx="3" fill="${i < 3 ? "#c2410c" : "#1f8a70"}" opacity="${0.55 + i * 0.07}"/>`).join("")}
    </g>
    <path class="kas-trend" pathLength="1" d="M239 76L265 108L291 140L317 172L343 204L369 236" fill="none" stroke="#12355b" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="0"/>
  </g>
  <g class="jar">
    <path d="M478 214h72v10c10 6 14 14 14 24v92a14 14 0 0 1-14 14h-72a14 14 0 0 1-14-14v-92c0-10 4-18 14-24z" fill="#f1f6f4" stroke="#12355b" stroke-width="3"/>
    <g clip-path="url(#kasJarClip)">
      <g class="jar-level">
        ${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${492 + (i % 3) * 22}" cy="${342 - Math.floor(i / 3) * 12}" rx="13" ry="5" fill="#f2b134" stroke="#9a6a07" stroke-width="1.5"/>`).join("")}
        ${Array.from({ length: 4 }, (_, i) => `<ellipse cx="${500 + (i % 2) * 26}" cy="${318 - Math.floor(i / 2) * 12}" rx="13" ry="5" fill="#f6c453" stroke="#9a6a07" stroke-width="1.5"/>`).join("")}
      </g>
    </g>
    <path d="M478 214h72v10c10 6 14 14 14 24v92a14 14 0 0 1-14 14h-72a14 14 0 0 1-14-14v-92c0-10 4-18 14-24z" fill="url(#kasGlass)"/>
    <rect x="470" y="198" width="88" height="18" rx="6" fill="#12355b"/>
    <path d="M500 207h28" stroke="#f7f4ec" stroke-width="3" stroke-linecap="round"/>
    <g class="jar-coin"><ellipse cx="514" cy="150" rx="13" ry="13" fill="#f2b134" stroke="#9a6a07" stroke-width="2"/><path d="M514 143v14M509 147h8a3 3 0 0 1 0 6h-6" fill="none" stroke="#9a6a07" stroke-width="2" stroke-linecap="round"/></g>
  </g>
  <g class="kas-shield" transform="translate(500 70)">
    <path d="M28 0l26 10v18c0 18-11 30-26 36C13 58 2 46 2 28V10z" fill="#ffffff" stroke="#12355b" stroke-width="3" stroke-linejoin="round"/>
    <path d="M16 31l8 8 16-17" fill="none" stroke="#1f8a70" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="kas kas--${kind}">
<a class="kas-skip" href="#konten">Skip to content</a>
<header class="kas-top">
  <div class="kas-top__in">
    <a class="kas-mark" href="/" aria-label="${esc(site.name)} — home">${mark()}<span class="kas-mark__words"><span class="kas-mark__name">${esc(site.name)}</span><span class="kas-mark__long">${esc(site.expansion)}</span></span></a>
    <button class="kas-burger" type="button" aria-expanded="false" aria-controls="kas-menu" aria-label="Open menu"><span class="kas-burger__bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="kas-burger__text">Topics</span></button>
    <nav id="kas-menu" class="kas-menu" aria-label="Main menu">
      <ul class="kas-menu__topics">${categories.map((c) => `<li><a href="${c.url}" style="--ink:${ink(ctx, c)}">${icon(c.icon, "kas-menu__icon")}<span>${esc(c.name)}</span></a></li>`).join("")}</ul>
      <ul class="kas-menu__site">${site.menu.map((m) => `<li><a href="${m.href}"${m.promo ? ' class="kas-menu__promo"' : ""}>${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
</header>
<main id="konten" class="kas-main">
${body}
</main>
<footer class="kas-foot">
  <div class="kas-foot__in">
    <section class="kas-foot__about">
      <p class="kas-foot__brand">${mark()}<span>${esc(site.name)}</span></p>
      <p class="kas-foot__long">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
      <p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    </section>
    <nav aria-label="Finance topics">
      <p class="kas-foot__head">Finance topics</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="About REPAY">
      <p class="kas-foot__head">About REPAY</p>
      <ul>${[...site.menu.filter((m) => !site.legal.some((l) => l.href === m.href)), ...site.legal].map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="kas-foot__line">© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)} · <span>General information, not personal financial or other professional advice.</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A ledger slip: topic tab, title, summary and reading time on a ruled card. */
const slip = (ctx, a, extra = "") => `<article class="slip ${extra}" style="--ink:${ink(ctx, a.cat)}">
  <a class="slip__link" href="${a.url}">
    <span class="slip__tab">${icon(a.cat.icon, "slip__icon")}<span>${ctx.esc(a.cat.name)}</span></span>
    <h3 class="slip__title">${ctx.esc(a.title)}</h3>
    <p class="slip__sum">${ctx.esc(a.description)}</p>
    <span class="slip__foot"><time datetime="${a.date}">${a.dateLabel}</time><span class="slip__dot" aria-hidden="true">·</span><b>${a.minutes}</b> <span>min read</span></span>
  </a>
</article>`;

const empty = () => `<div class="kas-empty"><p class="kas-empty__title">Our first articles are being prepared by the editors.</p><p>This page of the cash book is still empty. While you wait, get to know who we are and how we check every piece of financial information.</p><p class="kas-empty__links"><a class="kas-btn kas-btn--ghost" href="/about/">About Us</a> <a class="kas-btn kas-btn--ghost" href="/editorial-guidelines/">Editorial Guidelines</a></p></div>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [lead, ...rest] = articles;
  const body = `
<section class="kas-hero">
  <div class="kas-hero__text">
    <p class="kas-kicker">Family financial literacy</p>
    <h1 class="kas-hero__title">Record, plan, <span>pay it off</span> — one page every month</h1>
    <p class="kas-hero__lead">${esc(site.tagline)}.</p>
    <p class="kas-hero__intro">${esc(site.description)}</p>
    <p class="kas-hero__actions">${lead ? `<a class="kas-btn" href="${lead.url}">Read the latest article</a>` : `<a class="kas-btn" href="${categories[0].url}">Start with the budget</a>`}<a class="kas-btn kas-btn--ghost" href="/about/">About Us</a></p>
  </div>
  <figure class="kas-hero__art">${ledger()}</figure>
</section>

<section class="kas-topics" aria-labelledby="kas-topics-t">
  <header class="kas-heading"><p class="kas-kicker">Six topics</p><h2 id="kas-topics-t">Start with the part of the cash book you need most</h2></header>
  <ol class="kas-topics__list">
    ${categories.map((c, i) => `<li><a class="kas-topic" href="${c.url}" style="--ink:${ink(ctx, c)}">
      <span class="kas-topic__no">${String(i + 1).padStart(2, "0")}</span>
      <span class="kas-topic__icon">${icon(c.icon)}</span>
      <span class="kas-topic__name">${esc(c.name)}</span>
      <span class="kas-topic__desc">${esc(c.description)}</span>
      <span class="kas-topic__count"><b>${c.articles.length}</b> <span>articles</span></span>
    </a></li>`).join("\n    ")}
  </ol>
</section>

<section class="kas-order" aria-labelledby="kas-order-t">
  <div class="kas-order__in">
    <header><p class="kas-kicker kas-kicker--light">A reassuring order</p><h2 id="kas-order-t">Four layers of family finances</h2>
    <p>Not a fixed rule, but a way of thinking that helps many families decide what comes first when money feels tight.</p></header>
    <ol class="kas-order__steps">
      <li><strong>Essentials</strong> <span>Food, housing, electricity, water, travel to work and health come first.</span></li>
      <li><strong>Instalments on time</strong> <span>Paying obligations on schedule prevents fines and interest from piling up.</span></li>
      <li><strong>Emergency fund</strong> <span>A small cushion, topped up steadily, so that the unexpected does not turn into new debt.</span></li>
      <li><strong>Family goals</strong> <span>Children's education, a home and old age are planned with licensed products you understand.</span></li>
    </ol>
  </div>
</section>

<section class="kas-shelf" aria-labelledby="kas-latest-t">
  <header class="kas-heading"><p class="kas-kicker">Newest pages</p><h2 id="kas-latest-t">Latest articles</h2></header>
  ${lead ? `<div class="kas-grid kas-grid--lead">${slip(ctx, lead, "slip--lead")}${rest.slice(0, 2).map((a) => slip(ctx, a)).join("")}</div>${rest.length > 2 ? `<div class="kas-grid">${rest.slice(2, 14).map((a) => slip(ctx, a)).join("\n  ")}</div>` : ""}` : empty()}
</section>

<section class="kas-check" aria-labelledby="kas-check-t">
  <div class="kas-check__icon">${icon("perisai")}</div>
  <div>
    <h2 id="kas-check-t">Offered a loan by text message?</h2>
    <p>Do not download the app straight away. First check whether the provider is registered and licensed with Indonesia's Financial Services Authority (OJK) through OJK's official website or consumer service. Licensed institutions do not offer loans through private messages you never asked for.</p>
    <p><a class="kas-btn kas-btn--coral" href="/editorial-guidelines/">How we check information</a></p>
  </div>
</section>

${articles.length ? `<section class="kas-index" aria-labelledby="kas-index-t">
  <header class="kas-heading"><p class="kas-kicker">The cash book's contents</p><h2 id="kas-index-t">All articles by topic</h2></header>
  <div class="kas-index__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ul>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ul></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name} — ${site.tagline}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const body = `
<header class="kas-cat" style="--ink:${ink(ctx, c)}">
  <nav class="kas-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(c.name)}</span></nav>
  <div class="kas-cat__row"><span class="kas-cat__icon">${icon(c.icon)}</span><h1>${esc(c.name)}</h1></div>
  <p class="kas-cat__desc">${esc(c.description)}</p>
  <p class="kas-cat__count"><b>${c.articles.length}</b> <span>articles</span></p>
</header>
<section class="kas-shelf">
  ${c.articles.length ? `<div class="kas-grid">${c.articles.map((a) => slip(ctx, a)).join("\n  ")}</div>` : empty()}
</section>`;
  return layout(
    ctx,
    {
      title: `${c.name}: family finance guides`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "topic"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="kas-article" style="--ink:${ink(ctx, a.cat)}">
  <header class="kas-article__head">
    <nav class="kas-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <p class="kas-article__topic">${icon(a.cat.icon, "kas-article__icon")}<span>${esc(a.cat.name)}</span></p>
    <h1 class="kas-article__title">${esc(a.title)}</h1>
    <p class="kas-article__lead">${esc(a.description)}</p>
    <p class="kas-article__meta"><span>By</span> <a href="/about/">${esc(site.author)}</a> · <time datetime="${a.date}">${a.dateLabel}</time>${a.updated !== a.date ? ` · <span>Updated</span> <time datetime="${a.updated}">${a.updatedLabel}</time>` : ""} · <b>${a.minutes}</b> <span>min read</span></p>
  </header>
  <div class="kas-article__grid">
    ${toc.length > 2 ? `<aside class="kas-toc"><details open><summary>In this article</summary><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></details></aside>` : ""}
    <div class="kas-prose">
${a.html}
      <aside class="kas-note"><p><strong>Editor's note.</strong> <span>This article is general information, not personal financial advice. Figures in examples are only illustrations. Check rules and financial institutions' licences again with official sources such as OJK before making a decision.</span></p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="kas-shelf" aria-labelledby="kas-more-t">
  <header class="kas-heading"><p class="kas-kicker">Keep reading</p><h2 id="kas-more-t">More pages from the cash book</h2></header>
  <div class="kas-grid">${a.related.map((r) => slip(ctx, r)).join("")}</div>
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
    "article"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const body = `
<article class="kas-article kas-article--page">
  <header class="kas-article__head">
    <nav class="kas-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(p.title)}</span></nav>
    <h1 class="kas-article__title">${esc(p.title)}</h1>
    ${p.updated ? `<p class="kas-article__meta"><span>Last reviewed</span> <time datetime="${p.updated}">${ctx.fmtDate(p.updated)}</time></p>` : ""}
  </header>
  <div class="kas-article__grid kas-article__grid--single"><div class="kas-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="kas-lost">
  <p class="kas-lost__code">404</p>
  <h1>This page is not in the ledger</h1>
  <p>The page you are looking for is not on REPAY. The address may have changed or been mistyped. Please choose one of these topics:</p>
  <ol class="kas-topics__list">${ctx.categories.map((c, i) => `<li><a class="kas-topic" href="${c.url}" style="--ink:${ink(ctx, c)}"><span class="kas-topic__no">${String(i + 1).padStart(2, "0")}</span><span class="kas-topic__icon">${icon(c.icon)}</span><span class="kas-topic__name">${ctx.esc(c.name)}</span></a></li>`).join("")}</ol>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you are looking for is not on REPAY. Go back to the home page or choose a family money topic to read.", path: "/404.html", noindex: true }, body, "lost");
}
