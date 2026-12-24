// KINCLONG — "Jendela pagi" (the morning window).
//
// A home at its best is the hour after the windows are opened: light on a
// swept floor, a broom leaning on the wall, soap bubbles drifting up from the
// bucket and a plant on the sill turning to the sun. Fresh tile-green, lemon
// light, clean white and a warm terracotta for the pots. Every class here
// (kln-, pane-, tile-) belongs to KINCLONG alone.

/** Every Indonesian word the theme prints, with its English twin (theme/en.json is generated from this list). */
export const UI = [
  ["Skip to main content", "Skip to main content"],
  ["Home", "Home"],
  ["Main menu", "Main menu"],
  ["Open menu", "Open menu"],
  ["Menu", "Menu"],
  ["Areas", "Areas"],
  ["About the site", "About the site"],
  ["Breadcrumb", "Breadcrumb"],
  ["A magazine for a clean home", "A magazine for a clean home"],
  ["A clean home does not have to be exhausting", "A clean home does not have to be exhausting"],
  ["Start reading", "Start reading"],
  ["Meet the editors", "Meet the editors"],
  ["Choose an area", "Choose an area"],
  ["Six areas we cover", "Six areas we cover"],
  ["Where would you like to start today?", "Where would you like to start today?"],
  ["Latest", "Latest"],
  ["The latest tips from the editors", "The latest tips from the editors"],
  ["The editors are preparing the first articles.", "The editors are preparing the first articles."],
  ["We write every guide with care, so this shelf will fill up step by step. In the meantime, see how we work on our Editorial Guidelines page.", "We write every guide with care, so this shelf will fill up step by step. In the meantime, see how we work on our Editorial Guidelines page."],
  ["There are no articles in this area yet.", "There are no articles in this area yet."],
  ["Guides on this topic are being written and will appear here as soon as they are published.", "Guides on this topic are being written and will appear here as soon as they are published."],
  ["A cleaning rhythm", "A cleaning rhythm"],
  ["A little every day, a lighter weekend", "A little every day, a lighter weekend"],
  ["Every day", "Every day"],
  ["Every week", "Every week"],
  ["Every month", "Every month"],
  ["Wash up before bed and dry the sink.", "Wash up before bed and dry the sink."],
  ["Spend five minutes putting things back where they belong.", "Spend five minutes putting things back where they belong."],
  ["Open the windows to let fresh air in.", "Open the windows to let fresh air in."],
  ["Sweep and mop the busiest floors.", "Sweep and mop the busiest floors."],
  ["Change the sheets and pillowcases.", "Change the sheets and pillowcases."],
  ["Scrub the bathroom, including the toilet and basin.", "Scrub the bathroom, including the toilet and basin."],
  ["Clean the inside of the fridge and throw out expired food.", "Clean the inside of the fridge and throw out expired food."],
  ["Check drains, gutters and standing water where mosquitoes breed.", "Check drains, gutters and standing water where mosquitoes breed."],
  ["Sort out one drawer or shelf that is filling up.", "Sort out one drawer or shelf that is filling up."],
  ["The whole library", "The whole library"],
  ["Every guide, area by area", "Every guide, area by area"],
  ["By", "By"],
  ["Updated", "Updated"],
  ["Last reviewed", "Last reviewed"],
  ["In this guide", "In this guide"],
  ["A safety note.", "A safety note."],
  ["Never mix bleach with ammonia, vinegar or other acidic cleaners, as this can release toxic gas. Wear gloves, open a window, and keep all cleaning products away from children and pets. For poisoning or irritation, contact the nearest health facility straight away.", "Never mix bleach with ammonia, vinegar or other acidic cleaners, as this can release toxic gas. Wear gloves, open a window, and keep all cleaning products away from children and pets. For poisoning or irritation, contact the nearest health facility straight away."],
  ["Read next", "Read next"],
  ["Other guides that may help", "Other guides that may help"],
  ["home-care guides", "home-care guides"],
  ["Page not found", "Page not found"],
  ["We have swept this corner clean", "We have swept this corner clean"],
  ["The page you are looking for does not exist or has moved. Please choose one of these areas:", "The page you are looking for does not exist or has moved. Please choose one of these areas:"],
  ["The page you were looking for is not on KINCLONG.", "The page you were looking for is not on KINCLONG."],
  ["General information on home care. Follow the instructions on product labels and put safety first.", "General information on home care. Follow the instructions on product labels and put safety first."],
];
/** Counted words ("3 articles", "7 min read"): English singular and plural, written to en.json as patterns. */
export const COUNT = { "menit baca": ["min read", "min read"], artikel: ["article", "articles"] };
const T = Object.fromEntries(UI.map(([id]) => [id, id]));
const t = (s) => {
  if (!(s in T)) throw new Error(`KINCLONG theme: "${s}" is missing from UI`);
  return s;
};

const ICONS = {
  spons: `<rect x="9" y="17" width="30" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9 25h30" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="30" r="1.6" fill="currentColor"/><circle cx="25" cy="31" r="1.3" fill="currentColor"/><circle cx="32" cy="29.5" r="1.5" fill="currentColor"/><circle cx="35" cy="11" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="28" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  kotak: `<path d="M8 18l16-8 16 8v18l-16 8-16-8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 18l16 8 16-8M24 26v18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16 14l16 8" stroke="currentColor" stroke-width="1.6"/>`,
  keran: `<path d="M10 14h18a6 6 0 0 1 6 6v4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M18 8h6M21 8v6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M34 30c-2.5 3.5-3.5 5.5-3.5 7a3.5 3.5 0 0 0 7 0c0-1.5-1-3.5-3.5-7z" fill="currentColor"/><path d="M6 14v6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
  kursi: `<path d="M14 8h20v16H14z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 24h28v6H10zM13 30v12M35 30v12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 13h10M19 18h10" stroke="currentColor" stroke-width="1.6"/>`,
  daun: `<path d="M10 38C10 20 22 10 40 8c-1 18-12 30-30 30z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 38L30 18M20 28h-6M25 23v-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  botol: `<path d="M19 6h10v6l4 6v22a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V18l4-6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 24h18M15 34h18" stroke="currentColor" stroke-width="1.8"/><path d="M24 26.5l1.6 3.2 3.4.4-2.5 2.3.7 3.4-3.2-1.7-3.2 1.7.7-3.4-2.5-2.3 3.4-.4z" fill="currentColor"/>`,
};
const icon = (name, cls = "kln-icon") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.spons}</svg>`;

/** The morning window: sun through the panes, a broom sweeping, bubbles rising from a bucket, a plant on the sill. */
const morningWindow = () => `<svg class="pane-scene" viewBox="0 0 560 440" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="paneSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfeee3"/><stop offset="1" stop-color="#fff7d6"/></linearGradient>
    <radialGradient id="paneSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3a8"/><stop offset=".6" stop-color="#ffd84d" stop-opacity=".85"/><stop offset="1" stop-color="#ffd84d" stop-opacity="0"/></radialGradient>
    <linearGradient id="paneBeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></linearGradient>
    <linearGradient id="paneWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fbf8"/><stop offset="1" stop-color="#dcefe9"/></linearGradient>
    <radialGradient id="paneBubble" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".55" stop-color="#d6f5ff" stop-opacity=".35"/><stop offset="1" stop-color="#8fd8e8" stop-opacity=".55"/></radialGradient>
  </defs>
  <rect width="560" height="440" fill="url(#paneWall)"/>
  <g class="pane-window">
    <rect x="70" y="36" width="250" height="210" rx="10" fill="url(#paneSky)" stroke="#0f6b5c" stroke-width="8"/>
    <circle class="pane-sun" cx="250" cy="100" r="62" fill="url(#paneSun)"/>
    <circle cx="250" cy="100" r="22" fill="#ffe066"/>
    <g class="pane-cloud" fill="#ffffff" opacity=".9"><ellipse cx="130" cy="96" rx="34" ry="12"/><ellipse cx="152" cy="86" rx="22" ry="14"/></g>
    <path d="M195 36v210M70 141h250" stroke="#0f6b5c" stroke-width="6"/>
    <rect x="58" y="246" width="274" height="14" rx="4" fill="#0f6b5c"/>
  </g>
  <path class="pane-beam" d="M110 260L320 260 470 430 150 430z" fill="url(#paneBeam)"/>
  <g class="pane-plant">
    <path d="M250 246c-4-26 4-44 18-56M262 246c6-22 20-34 36-38M244 246c-14-18-30-22-42-20" fill="none" stroke="#1d8a5b" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="270" cy="188" rx="14" ry="7" transform="rotate(-40 270 188)" fill="#2fae73"/>
    <ellipse cx="298" cy="206" rx="15" ry="7" transform="rotate(-15 298 206)" fill="#2fae73"/>
    <ellipse cx="204" cy="224" rx="14" ry="6" transform="rotate(20 204 224)" fill="#2fae73"/>
    <path d="M232 228h44l-6 18h-32z" fill="#d9784f"/>
  </g>
  <rect x="0" y="380" width="560" height="60" fill="#cfe6df"/>
  <g stroke="#b9d8cf" stroke-width="2">${[0, 80, 160, 240, 320, 400, 480].map((x) => `<path d="M${x} 380l-30 60"/>`).join("")}</g>
  <g class="pane-bucket">
    <path d="M384 318h86l-10 66h-66z" fill="#3fb8a1" stroke="#0f6b5c" stroke-width="4" stroke-linejoin="round"/>
    <path d="M388 318c10-34 72-34 82 0" fill="none" stroke="#0f6b5c" stroke-width="4"/>
    <ellipse cx="427" cy="318" rx="43" ry="9" fill="#e9fbff" stroke="#0f6b5c" stroke-width="3"/>
    ${[[402, 312, 7], [420, 308, 9], [440, 311, 6], [456, 314, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="#9ad7e3" stroke-width="1.5"/>`).join("")}
  </g>
  <g class="pane-bubbles">
    ${[[410, 290, 12, 0], [436, 300, 8, 1.1], [452, 284, 15, 2.2], [424, 296, 6, 3.1], [446, 304, 10, 4]].map(([x, y, r, d]) => `<circle style="--d:${d}s" cx="${x}" cy="${y}" r="${r}" fill="url(#paneBubble)" stroke="#9ad7e3" stroke-width="1"/>`).join("")}
  </g>
  <g class="pane-broom">
    <path d="M160 140L208 372" stroke="#a5683f" stroke-width="8" stroke-linecap="round"/>
    <path d="M186 362l46-10 30 62-84 18z" fill="#f2c14e" stroke="#c68f22" stroke-width="3" stroke-linejoin="round"/>
    <path d="M200 370l8 50M214 366l12 50M228 363l16 48M190 372l2 50" stroke="#c68f22" stroke-width="2"/>
    <path d="M184 360l50-10" stroke="#0f6b5c" stroke-width="6" stroke-linecap="round"/>
  </g>
  <g class="pane-dust" fill="#9bb9b0">${[[150, 418], [132, 410], [118, 422], [104, 414]].map(([x, y], i) => `<circle style="--d:${i * 0.25}s" cx="${x}" cy="${y}" r="${3 - i * 0.4}"/>`).join("")}</g>
  <g class="pane-sparkles" fill="#ffd84d">
    ${[[96, 330, 0], [300, 300, 0.8], [520, 250, 1.6], [500, 120, 2.4], [360, 200, 1.2]].map(([x, y, d]) => `<path style="--d:${d}s;transform-origin:${x}px ${y}px" d="M${x} ${y - 12}l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>`).join("")}
  </g>
</svg>`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  const footLinks = [...site.menu, ...site.legal].filter((m, i, all) => all.findIndex((x) => x.href === m.href) === i);
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="kln kln--${kind}">
<a class="kln-skip" href="#isi">${t("Skip to main content")}</a>
<div class="kln-progress" aria-hidden="true"><span></span></div>
<header class="kln-head">
  <div class="kln-head__in">
    <a class="kln-logo" href="/" aria-label="${esc(site.name)} — ${t("Home")}">
      <svg class="kln-logo__mark" viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false"><rect x="2" y="2" width="36" height="36" rx="11" fill="#0f6b5c"/><path d="M20 8l2.6 7.4L30 18l-7.4 2.6L20 28l-2.6-7.4L10 18l7.4-2.6z" fill="#ffe066"/><circle cx="29" cy="29" r="3" fill="#bfeee3"/></svg>
      <span class="kln-logo__text"><span class="kln-logo__name">${esc(site.name)}</span><span class="kln-logo__sub">${esc(site.expansion)}</span></span>
    </a>
    <button class="kln-burger" type="button" aria-expanded="false" aria-controls="kln-nav" aria-label="${t("Open menu")}"><span class="kln-burger__bars" aria-hidden="true"><span></span><span></span><span></span></span><span class="kln-burger__word">${t("Menu")}</span></button>
    <nav id="kln-nav" class="kln-nav" aria-label="${t("Main menu")}">
      <ul class="kln-nav__list">
        <li><a href="/">${t("Home")}</a></li>
        ${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("\n        ")}
        ${site.menu.map((m) => `<li class="kln-nav__soft"><a href="${m.href}">${esc(m.label)}</a></li>`).join("\n        ")}
      </ul>
    </nav>
  </div>
</header>
<main id="isi" class="kln-main">
${body}
</main>
<footer class="kln-foot">
  <div class="kln-foot__in">
    <section class="kln-foot__brand">
      <p class="kln-foot__name">${esc(site.name)}</p>
      <p class="kln-foot__sub">${esc(site.expansion)}</p>
      <p class="kln-foot__desc">${esc(site.description)}</p>
    </section>
    <nav class="kln-foot__col" aria-label="${t("Areas")}">
      <p class="kln-foot__title">${t("Areas")}</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav class="kln-foot__col" aria-label="${t("About the site")}">
      <p class="kln-foot__title">${t("About the site")}</p>
      <ul>${footLinks.map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <div class="kln-foot__base">
    <p class="kln-foot__copy">© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)}</p>
    <p class="kln-foot__note">${t("General information on home care. Follow the instructions on product labels and put safety first.")}</p>
  </div>
</footer>
${ctx.tail()}
</body>
</html>`;
}

const crumbs = (ctx, items) =>
  `<nav class="kln-crumbs" aria-label="${t("Breadcrumb")}"><ol>${items
    .map((it, i) => (i === items.length - 1 || !it.href ? `<li><span aria-current="page">${ctx.esc(it.name)}</span></li>` : `<li><a href="${it.href}">${ctx.esc(it.name)}</a></li>`))
    .join("")}</ol></nav>`;

/** A tile card for one guide. */
const tile = (ctx, a, extra = "") => `<article class="tile ${extra}">
  <a class="tile__link" href="${a.url}">
    <span class="tile__cat">${icon(a.cat.icon, "tile__icon")}${ctx.esc(a.cat.name)}</span>
    <h3 class="tile__title">${ctx.esc(a.title)}</h3>
    <p class="tile__sum">${ctx.esc(a.description)}</p>
    <span class="tile__meta"><time datetime="${a.date}">${a.dateLabel}</time> · <span>${a.minutes} menit baca</span></span>
  </a>
</article>`;

const empty = (title, text) => `<div class="kln-empty" role="status">
  <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="30" fill="#e6f6f1"/><path d="M20 44l10-26 4 2-8 26z" fill="#f2c14e"/><path d="M38 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#0f6b5c"/></svg>
  <p class="kln-empty__title">${title}</p>
  <p>${text}</p>
</div>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [first, ...rest] = articles;
  const rhythm = [
    ["Every day", ["Wash up before bed and dry the sink.", "Spend five minutes putting things back where they belong.", "Open the windows to let fresh air in."]],
    ["Every week", ["Sweep and mop the busiest floors.", "Change the sheets and pillowcases.", "Scrub the bathroom, including the toilet and basin."]],
    ["Every month", ["Clean the inside of the fridge and throw out expired food.", "Check drains, gutters and standing water where mosquitoes breed.", "Sort out one drawer or shelf that is filling up."]],
  ];
  const body = `
<section class="kln-hero">
  <div class="kln-hero__text">
    <p class="kln-kicker">${t("A magazine for a clean home")}</p>
    <h1 class="kln-hero__title">${t("A clean home does not have to be exhausting")}</h1>
    <p class="kln-hero__lead">${esc(site.tagline)}.</p>
    <p class="kln-hero__desc">${esc(site.description)}</p>
    <p class="kln-hero__actions">${first ? `<a class="kln-btn" href="${first.url}">${t("Start reading")}</a>` : ""}<a class="kln-btn kln-btn--line" href="/about/">${t("Meet the editors")}</a></p>
  </div>
  <figure class="kln-hero__art">${morningWindow()}</figure>
</section>

<section class="kln-rooms" aria-labelledby="kln-rooms-t">
  <header class="kln-heading"><p class="kln-kicker">${t("Six areas we cover")}</p><h2 id="kln-rooms-t">${t("Where would you like to start today?")}</h2></header>
  <ul class="kln-rooms__grid">
    ${categories.map((c) => `<li><a class="kln-room" href="${c.url}">
      <span class="kln-room__icon">${icon(c.icon)}</span>
      <span class="kln-room__name">${esc(c.name)}</span>
      <span class="kln-room__desc">${esc(c.description)}</span>
      <span class="kln-room__count">${c.articles.length === 1 ? "article" : "articles"}</span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

<section class="kln-latest" aria-labelledby="kln-latest-t">
  <header class="kln-heading"><p class="kln-kicker">${t("Latest")}</p><h2 id="kln-latest-t">${t("The latest tips from the editors")}</h2></header>
  ${first ? `<div class="kln-latest__grid">${tile(ctx, first, "tile--wide")}${rest.slice(0, 8).map((a) => tile(ctx, a)).join("\n  ")}</div>` : empty(t("The editors are preparing the first articles."), t("We write every guide with care, so this shelf will fill up step by step. In the meantime, see how we work on our Editorial Guidelines page."))}
</section>

<section class="kln-rhythm" aria-labelledby="kln-rhythm-t">
  <header class="kln-heading"><p class="kln-kicker">${t("A cleaning rhythm")}</p><h2 id="kln-rhythm-t">${t("A little every day, a lighter weekend")}</h2></header>
  <div class="kln-rhythm__grid">
    ${rhythm.map(([title, items], i) => `<section class="kln-rhythm__card kln-rhythm__card--${i + 1}"><h3>${t(title)}</h3><ul>${items.map((x) => `<li>${t(x)}</li>`).join("")}</ul></section>`).join("\n    ")}
  </div>
</section>

${articles.length ? `<section class="kln-library" aria-labelledby="kln-lib-t">
  <header class="kln-heading"><p class="kln-kicker">${t("The whole library")}</p><h2 id="kln-lib-t">${t("Every guide, area by area")}</h2></header>
  <div class="kln-library__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ul>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ul></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name}: ${site.expansion}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const body = `
<header class="kln-pagehead">
  ${crumbs(ctx, [{ name: t("Home"), href: "/" }, { name: c.name }])}
  <span class="kln-pagehead__icon">${icon(c.icon)}</span>
  <h1>${esc(c.name)}</h1>
  <p class="kln-pagehead__lead">${esc(c.description)}</p>
  <p class="kln-pagehead__count">${c.articles.length === 1 ? "article" : "articles"}</p>
</header>
<section class="kln-latest kln-latest--cat">
  ${c.articles.length ? `<div class="kln-latest__grid">${c.articles.map((a) => tile(ctx, a)).join("\n  ")}</div>` : empty(t("There are no articles in this area yet."), t("Guides on this topic are being written and will appear here as soon as they are published."))}
</section>`;
  return layout(
    ctx,
    {
      title: `${c.name}: ${t("home-care guides")}`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: t("Home"), path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "cat"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="kln-article">
  <header class="kln-article__head">
    ${crumbs(ctx, [{ name: t("Home"), href: "/" }, { name: a.cat.name, href: a.cat.url }, { name: a.title }])}
    <p class="kln-article__cat">${icon(a.cat.icon, "kln-article__caticon")}<a href="${a.cat.url}">${esc(a.cat.name)}</a></p>
    <h1 class="kln-article__title">${esc(a.title)}</h1>
    <p class="kln-article__lead">${esc(a.description)}</p>
    <p class="kln-article__meta"><span>${t("By")} ${esc(site.author)}</span> · <time datetime="${a.date}">${a.dateLabel}</time>${a.updated !== a.date ? ` · <span>${t("Updated")}</span> <time datetime="${a.updated}">${a.updatedLabel}</time>` : ""} · <span>${a.minutes} menit baca</span></p>
  </header>
  <div class="kln-article__grid">
    ${toc.length > 2 ? `<nav class="kln-toc" aria-label="${t("In this guide")}"><p class="kln-toc__title">${t("In this guide")}</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="kln-prose">
${a.html}
      <aside class="kln-safety"><p><strong>${t("A safety note.")}</strong> ${t("Never mix bleach with ammonia, vinegar or other acidic cleaners, as this can release toxic gas. Wear gloves, open a window, and keep all cleaning products away from children and pets. For poisoning or irritation, contact the nearest health facility straight away.")}</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="kln-latest kln-latest--next" aria-labelledby="kln-next-t">
  <header class="kln-heading"><p class="kln-kicker">${t("Read next")}</p><h2 id="kln-next-t">${t("Other guides that may help")}</h2></header>
  <div class="kln-latest__grid">${a.related.map((r) => tile(ctx, r)).join("")}</div>
</section>` : ""}`;
  return layout(
    ctx,
    {
      title: a.title,
      description: a.description,
      path: a.url,
      type: "article",
      jsonld: [
        ctx.crumbs([{ name: t("Home"), path: "/" }, { name: a.cat.name, path: a.cat.url }, { name: a.title, path: a.url }]),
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
<article class="kln-article kln-article--page">
  <header class="kln-article__head">
    ${crumbs(ctx, [{ name: t("Home"), href: "/" }, { name: p.title }])}
    <h1 class="kln-article__title">${esc(p.title)}</h1>
    ${p.description ? `<p class="kln-article__lead">${esc(p.description)}</p>` : ""}
    ${p.updated ? `<p class="kln-article__meta"><span>${t("Last reviewed")}</span> <time datetime="${p.updated}">${ctx.fmtDate(p.updated)}</time></p>` : ""}
  </header>
  <div class="kln-article__grid kln-article__grid--single"><div class="kln-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: t("Home"), path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="kln-lost">
  <p class="kln-lost__code" aria-hidden="true">404</p>
  <h1>${t("We have swept this corner clean")}</h1>
  <p>${t("The page you are looking for does not exist or has moved. Please choose one of these areas:")}</p>
  <ul class="kln-rooms__grid">${ctx.categories.map((c) => `<li><a class="kln-room" href="${c.url}"><span class="kln-room__icon">${icon(c.icon)}</span><span class="kln-room__name">${ctx.esc(c.name)}</span></a></li>`).join("")}</ul>
</section>`;
  return layout(ctx, { title: t("Page not found"), description: t("The page you were looking for is not on KINCLONG."), path: "/404.html", noindex: true }, body, "lost");
}
