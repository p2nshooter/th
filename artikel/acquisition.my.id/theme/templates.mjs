// CAKAP — "Buku catatan kotak-kotak" (the squared notebook).
//
// A learner's notebook lying open on the desk: squared paper, a margin line in red, ring holes along the spine,
// a highlighter stripe across the words that matter. Every guide is a lesson card clipped into the notebook, every
// topic a learning path drawn as stepping stones. The hero shows a staircase of blocks rising out of an open book
// while a pencil draws the line of progress. All classes here (ckp-, card-, step-) belong to CAKAP alone.

/** Every Indonesian phrase the theme prints, with its English twin (theme/en.json is written from this list). */
export const UI = [
  ["Skip to content", "Skip to content"],
  ["Home", "Home"],
  ["Main menu", "Main menu"],
  ["Open menu", "Open menu"],
  ["Menu", "Menu"],
  ["Learning paths", "Learning paths"],
  ["About CAKAP", "About CAKAP"],
  ["Breadcrumb", "Breadcrumb"],
  ["A magazine for learning skills", "A magazine for learning skills"],
  ["Learn anything,", "Learn anything,"],
  ["one step", "one step"],
  ["at a", "at a"],
  ["time", "time"],
  ["Start learning", "Start learning"],
  ["See the learning paths", "See the learning paths"],
  ["A map of learning paths", "A map of learning paths"],
  ["Six paths, one aim: a little more capable every day", "Six paths, one aim: a little more capable every day"],
  ["Latest lessons", "Latest lessons"],
  ["Just added to the notebook", "Just added to the notebook"],
  ["The editors are preparing the first articles.", "The editors are preparing the first articles."],
  ["We plan, test and re-check every lesson before it is published, so this notebook will fill up step by step. Meanwhile, get to know us and how we write.", "We plan, test and re-check every lesson before it is published, so this notebook will fill up step by step. Meanwhile, get to know us and how we write."],
  ["This path is being prepared.", "This path is being prepared."],
  ["Lessons for this path are being written and will appear here as soon as they are published.", "Lessons for this path are being written and will appear here as soon as they are published."],
  ["About Us", "About Us"],
  ["Editorial Guidelines", "Editorial Guidelines"],
  ["The learning cycle", "The learning cycle"],
  ["Four steps we use in every lesson", "Four steps we use in every lesson"],
  ["Understand", "Understand"],
  ["Start with the big picture: what you want to master, why it matters and what a good result looks like.", "Start with the big picture: what you want to master, why it matters and what a good result looks like."],
  ["Try", "Try"],
  ["Practise straight away, on a small scale. Mistakes in early attempts are material to learn from, not failures.", "Practise straight away, on a small scale. Mistakes in early attempts are material to learn from, not failures."],
  ["Recall", "Recall"],
  ["Test yourself without looking at your notes. Pulling a memory back out makes it stronger than rereading.", "Test yourself without looking at your notes. Pulling a memory back out makes it stronger than rereading."],
  ["Repeat", "Repeat"],
  ["Come back to the material after a few days, then leave longer gaps. Little and often lasts longer.", "Come back to the material after a few days, then leave longer gaps. Little and often lasts longer."],
  ["The whole notebook", "The whole notebook"],
  ["Every lesson, path by path", "Every lesson, path by path"],
  ["Path", "Path"],
  ["By", "By"],
  ["Published", "Published"],
  ["Updated", "Updated"],
  ["Lesson map", "Lesson map"],
  ["Reading progress", "Reading progress"],
  ["Last reviewed", "Last reviewed"],
  ["Editor's note.", "Editor's note."],
  ["Everyone learns at a different pace. Adapt the advice in this lesson to your time, goals and circumstances, and do not hesitate to ask a teacher, mentor or professional when an important decision is involved.", "Everyone learns at a different pace. Adapt the advice in this lesson to your time, goals and circumstances, and do not hesitate to ask a teacher, mentor or professional when an important decision is involved."],
  ["Keep learning", "Keep learning"],
  ["Next lessons", "Next lessons"],
  ["skill-learning guides", "skill-learning guides"],
  ["Page not found", "Page not found"],
  ["This page is not in the notebook yet", "This page is not in the notebook yet"],
  ["The address may be mistyped or the page may have moved. Try starting from one of these learning paths:", "The address may be mistyped or the page may have moved. Try starting from one of these learning paths:"],
  ["The page you are looking for is not on CAKAP. Go back to the home page or choose one of the skill-learning paths.", "The page you are looking for is not on CAKAP. Go back to the home page or choose one of the skill-learning paths."],
  ["General information for self-study, not professional advice; everyone's learning results differ.", "General information for self-study, not professional advice; everyone's learning results differ."],
];
/** Counted words ("3 lessons", "7 min read"): English singular and plural, written to en.json as patterns. */
export const COUNT = { "menit baca": ["min read", "min read"], pelajaran: ["lesson", "lessons"] };
/** Words in theme/assets/palace.js, for the English script. */
export const SCRIPT = { "Tutup menu": "Close menu", "Open menu": "Open menu" };

const T = new Set(UI.map(([id]) => id));
const t = (s) => {
  if (!T.has(s)) throw new Error(`CAKAP theme: "${s}" is missing from UI`);
  return s;
};
/** A steady hue per path, so a path keeps its colour on every page. */
const HUES = { lampu: "#f2a33a", bicara: "#3d8b7d", laptop: "#4f6fb3", tas: "#c2543a", buku: "#8a5a9e", target: "#2f8f4e" };
const hue = (c) => HUES[c.icon] || "#f2a33a";

const ICONS = {
  lampu: `<path d="M24 6a13 13 0 0 0-8 23c2 2 3 4 3 7h10c0-3 1-5 3-7A13 13 0 0 0 24 6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M19 40h10M20 44h8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M21 22l3 4 3-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  bicara: `<path d="M6 10h24a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H16l-7 6v-6H6a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M38 20h4a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-2v5l-6-5h-8a4 4 0 0 1-4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M11 23l4-9 4 9M12.5 20h5M23 23v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  laptop: `<rect x="9" y="10" width="30" height="21" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M4 36h40l-3 4H7z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M19 17l-4 4 4 4M29 17l4 4-4 4M26 15l-4 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  tas: `<rect x="6" y="15" width="36" height="25" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M18 15v-4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M6 26h36" stroke="currentColor" stroke-width="1.8"/><rect x="21" y="23" width="6" height="6" rx="1" fill="currentColor"/>`,
  buku: `<path d="M24 12c-5-4-12-4-18-2v28c6-2 13-2 18 2 5-4 12-4 18-2V10c-6-2-13-2-18 2z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 12v28" stroke="currentColor" stroke-width="2"/><path d="M11 18h8M11 24h8M29 18h8M29 24h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  target: `<circle cx="22" cy="26" r="16" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="22" cy="26" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="22" cy="26" r="3" fill="currentColor"/><path d="M22 26L40 8M34 8h6v6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
};
const icon = (name, cls = "ckp-icon") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.lampu}</svg>`;

/** The wordmark: a ring-bound notebook corner with a tick. */
const mark = () => `<svg class="ckp-logo" viewBox="0 0 44 44" width="40" height="40" aria-hidden="true" focusable="false"><rect x="7" y="4" width="32" height="36" rx="4" fill="#fbf8f1" stroke="#22262e" stroke-width="2.5"/><path d="M14 4v36" stroke="#c2543a" stroke-width="2"/><g fill="#22262e"><circle cx="7" cy="12" r="2.2"/><circle cx="7" cy="22" r="2.2"/><circle cx="7" cy="32" r="2.2"/></g><path d="M19 23l5 5 10-12" fill="none" stroke="#f2a33a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** The hero: squared paper, an open book, blocks that rise into stairs, a pencil drawing the progress line. */
const studyDesk = () => {
  const steps = [0, 1, 2, 3, 4];
  const colours = ["#f2a33a", "#3d8b7d", "#4f6fb3", "#c2543a", "#8a5a9e"];
  return `<svg class="ckp-scene" viewBox="0 0 600 460" aria-hidden="true" focusable="false">
  <defs>
    <pattern id="ckpGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#d9d1bf" stroke-width="1"/></pattern>
    <linearGradient id="ckpPage" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#efe8d8"/><stop offset=".12" stop-color="#fbf8f1"/><stop offset="1" stop-color="#fbf8f1"/></linearGradient>
  </defs>
  <rect width="600" height="460" rx="18" fill="#fbf8f1"/>
  <rect width="600" height="460" rx="18" fill="url(#ckpGrid)"/>
  <path d="M70 0v460" stroke="#e2a092" stroke-width="2"/>
  <g class="ckp-scene__rings" fill="#22262e">${[60, 140, 220, 300, 380].map((y) => `<circle cx="28" cy="${y}" r="9"/>`).join("")}</g>
  <g class="ckp-scene__book">
    <path d="M150 392c50-22 100-22 150 0 50-22 100-22 150 0v26c-50-22-100-22-150 0-50-22-100-22-150 0z" fill="#22262e"/>
    <path d="M150 384c50-22 100-22 150 0v26c-50-22-100-22-150 0z" fill="url(#ckpPage)" stroke="#22262e" stroke-width="2.5"/>
    <path d="M300 384c50-22 100-22 150 0v26c-50-22-100-22-150 0z" fill="#fbf8f1" stroke="#22262e" stroke-width="2.5"/>
  </g>
  ${steps
    .map((i) => {
      const x = 176 + i * 52;
      const h = 34 + i * 40;
      return `<g class="step" style="--i:${i}"><rect x="${x}" y="${376 - h}" width="46" height="${h}" rx="6" fill="${colours[i]}"/><rect x="${x}" y="${376 - h}" width="46" height="10" rx="5" fill="#ffffff" opacity=".28"/></g>`;
    })
    .join("\n  ")}
  <g class="ckp-scene__climber"><circle cx="0" cy="0" r="13" fill="#22262e"/><circle cx="4" cy="-3" r="3" fill="#fbf8f1"/></g>
  <path class="ckp-scene__line" d="M110 330C170 320 190 290 230 280S310 230 350 200 430 120 500 96" fill="none" stroke="#22262e" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="6 9"/>
  <g class="ckp-scene__pencil"><g transform="rotate(-40)"><rect x="-9" y="-62" width="18" height="52" rx="2" fill="#f2a33a" stroke="#22262e" stroke-width="2.5"/><rect x="-9" y="-70" width="18" height="10" rx="2" fill="#e2a092" stroke="#22262e" stroke-width="2.5"/><path d="M-9 -10L0 8 9 -10z" fill="#f3e2c4" stroke="#22262e" stroke-width="2.5" stroke-linejoin="round"/><path d="M-3 2L0 8 3 2z" fill="#22262e"/></g></g>
  <g class="ckp-scene__bulb"><circle cx="520" cy="210" r="30" fill="#fff3d1" class="ckp-scene__glow"/><path d="M520 186a18 18 0 0 0-11 32c3 3 4 5 4 9h14c0-4 1-6 4-9a18 18 0 0 0-11-32z" fill="#f2a33a" stroke="#22262e" stroke-width="2.5"/><path d="M513 233h14M515 239h10" stroke="#22262e" stroke-width="2.5" stroke-linecap="round"/></g>
  <g class="ckp-scene__bubble"><path d="M110 80h96a10 10 0 0 1 10 10v40a10 10 0 0 1-10 10h-60l-18 16v-16h-18a10 10 0 0 1-10-10V90a10 10 0 0 1 10-10z" fill="#3d8b7d"/><text x="158" y="121" font-family="Georgia, serif" font-size="30" fill="#fbf8f1" text-anchor="middle">Aa</text></g>
  <g class="ckp-scene__ticks" fill="none" stroke="#2f8f4e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${[[420, 300], [470, 330], [520, 300]].map(([x, y], i) => `<path style="--d:${(i * 0.6).toFixed(1)}s" d="M${x} ${y}l8 8 16-18"/>`).join("")}</g>
</svg>`;
};

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  const info = [...site.menu, ...site.legal].filter((m, i, all) => all.findIndex((x) => x.href === m.href) === i);
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="ckp ckp--${kind}">
<a class="ckp-skip" href="#mulai">${t("Skip to content")}</a>
<header class="ckp-bar">
  <div class="ckp-bar__in">
    <a class="ckp-brand" href="/" aria-label="${esc(site.name)} — ${t("Home")}">${mark()}<span class="ckp-brand__txt"><span class="ckp-brand__name">${esc(site.name)}</span><span class="ckp-brand__sub">${esc(site.expansion)}</span></span></a>
    <button class="ckp-burger" type="button" aria-expanded="false" aria-controls="ckp-nav" aria-label="${t("Open menu")}"><span class="ckp-burger__lines" aria-hidden="true"></span><span class="ckp-burger__word">${t("Menu")}</span></button>
    <nav id="ckp-nav" class="ckp-nav" aria-label="${t("Main menu")}">
      <ul class="ckp-nav__paths">${categories.map((c) => `<li><a href="${c.url}" style="--hue:${hue(c)}">${esc(c.name)}</a></li>`).join("")}</ul>
      <ul class="ckp-nav__info">${site.menu.map((m) => `<li><a href="${m.href}"${m.promo ? ' class="ckp-nav__promo"' : ""}>${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
</header>
<main id="mulai" class="ckp-main">
${body}
</main>
<footer class="ckp-foot">
  <div class="ckp-foot__in">
    <section class="ckp-foot__brand">
      <p class="ckp-foot__name">${mark()}<span>${esc(site.name)}</span></p>
      <p class="ckp-foot__sub">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
      <p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    </section>
    <nav aria-label="${t("Learning paths")}">
      <p class="ckp-foot__title">${t("Learning paths")}</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="${t("About CAKAP")}">
      <p class="ckp-foot__title">${t("About CAKAP")}</p>
      <ul>${info.map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <div class="ckp-foot__base">
    <p>© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)}</p>
    <p>${t("General information for self-study, not professional advice; everyone's learning results differ.")}</p>
  </div>
</footer>
${ctx.tail()}
</body>
</html>`;
}

const crumbs = (ctx, items) =>
  `<nav class="ckp-crumbs" aria-label="${t("Breadcrumb")}"><ol>${items
    .map((it, i) => (i === items.length - 1 || !it.href ? `<li><span aria-current="page">${ctx.esc(it.name)}</span></li>` : `<li><a href="${it.href}">${ctx.esc(it.name)}</a></li>`))
    .join("")}</ol></nav>`;

/** A lesson card: the path's colour as a highlighter stripe, the path, title, summary and reading time. */
const card = (ctx, a, extra = "") => `<article class="card ${extra}" style="--hue:${hue(a.cat)}">
  <a class="card__link" href="${a.url}">
    <span class="card__path">${icon(a.cat.icon, "card__icon")}<span>${ctx.esc(a.cat.name)}</span></span>
    <h3 class="card__title"><span class="card__mark">${ctx.esc(a.title)}</span></h3>
    <p class="card__sum">${ctx.esc(a.description)}</p>
    <span class="card__foot"><time datetime="${a.date}">${a.dateLabel}</time> · <span>${a.minutes} menit baca</span><span class="card__arrow" aria-hidden="true">→</span></span>
  </a>
</article>`;

const empty = (title, text) => `<div class="ckp-empty" role="status">
  <svg viewBox="0 0 64 64" width="60" height="60" aria-hidden="true" focusable="false"><rect x="10" y="6" width="44" height="52" rx="5" fill="#fbf8f1" stroke="#22262e" stroke-width="2.5"/><path d="M18 6v52" stroke="#c2543a" stroke-width="2"/><path d="M24 22h22M24 31h22M24 40h14" stroke="#d9d1bf" stroke-width="2.5" stroke-linecap="round"/><path d="M40 44l14-14 4 4-14 14h-4z" fill="#f2a33a" stroke="#22262e" stroke-width="2"/></svg>
  <p class="ckp-empty__title">${title}</p>
  <p>${text}</p>
  <p class="ckp-empty__links"><a class="ckp-btn ckp-btn--line" href="/about/">${t("About Us")}</a> <a class="ckp-btn ckp-btn--line" href="/editorial-guidelines/">${t("Editorial Guidelines")}</a></p>
</div>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const cycle = [
    ["Understand", "Start with the big picture: what you want to master, why it matters and what a good result looks like."],
    ["Try", "Practise straight away, on a small scale. Mistakes in early attempts are material to learn from, not failures."],
    ["Recall", "Test yourself without looking at your notes. Pulling a memory back out makes it stronger than rereading."],
    ["Repeat", "Come back to the material after a few days, then leave longer gaps. Little and often lasts longer."],
  ];
  const body = `
<section class="ckp-hero">
  <div class="ckp-hero__in">
    <div class="ckp-hero__text">
      <p class="ckp-kicker">${t("A magazine for learning skills")}</p>
      <h1 class="ckp-hero__title">${t("Learn anything,")} <span class="ckp-hl">${t("one step")}</span> ${t("at a")} <span class="ckp-hl ckp-hl--b">${t("time")}</span></h1>
      <p class="ckp-hero__lead">${esc(site.tagline)}.</p>
      <p class="ckp-hero__desc">${esc(site.description)}</p>
      <p class="ckp-hero__cta">${articles[0] ? `<a class="ckp-btn" href="${articles[0].url}">${t("Start learning")}</a>` : ""}<a class="ckp-btn ckp-btn--line" href="#jalur">${t("See the learning paths")}</a></p>
    </div>
    <figure class="ckp-hero__art">${studyDesk()}</figure>
  </div>
</section>

<section class="ckp-paths" id="jalur" aria-labelledby="ckp-paths-t">
  <header class="ckp-head"><p class="ckp-kicker">${t("A map of learning paths")}</p><h2 id="ckp-paths-t">${t("Six paths, one aim: a little more capable every day")}</h2></header>
  <ol class="ckp-paths__list">
    ${categories.map((c, i) => `<li><a class="path" href="${c.url}" style="--hue:${hue(c)}">
      <span class="path__no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
      <span class="path__icon">${icon(c.icon)}</span>
      <span class="path__name">${esc(c.name)}</span>
      <span class="path__desc">${esc(c.description)}</span>
      <span class="path__count">${c.articles.length === 1 ? "lesson" : "lessons"}</span>
    </a></li>`).join("\n    ")}
  </ol>
</section>

<section class="ckp-latest" aria-labelledby="ckp-latest-t">
  <header class="ckp-head"><p class="ckp-kicker">${t("Latest lessons")}</p><h2 id="ckp-latest-t">${t("Just added to the notebook")}</h2></header>
  ${articles.length ? `<div class="ckp-cards">${articles.slice(0, 9).map((a, i) => card(ctx, a, i === 0 ? "card--wide" : "")).join("\n  ")}</div>` : empty(t("The editors are preparing the first articles."), t("We plan, test and re-check every lesson before it is published, so this notebook will fill up step by step. Meanwhile, get to know us and how we write."))}
</section>

<section class="ckp-cycle" aria-labelledby="ckp-cycle-t">
  <div class="ckp-cycle__in">
    <header class="ckp-head ckp-head--light"><p class="ckp-kicker">${t("The learning cycle")}</p><h2 id="ckp-cycle-t">${t("Four steps we use in every lesson")}</h2></header>
    <ol class="ckp-cycle__list">
      ${cycle.map(([h, p], i) => `<li style="--i:${i}"><span class="ckp-cycle__no" aria-hidden="true">${i + 1}</span><h3>${t(h)}</h3><p>${t(p)}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>

${articles.length ? `<section class="ckp-index" aria-labelledby="ckp-index-t">
  <header class="ckp-head"><p class="ckp-kicker">${t("The whole notebook")}</p><h2 id="ckp-index-t">${t("Every lesson, path by path")}</h2></header>
  <div class="ckp-index__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section style="--hue:${hue(c)}"><h3><a href="${c.url}">${esc(c.name)}</a></h3><ul>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ul></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name}: ${site.expansion}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const body = `
<header class="ckp-pathhead" style="--hue:${hue(c)}">
  ${crumbs(ctx, [{ name: t("Home"), href: "/" }, { name: c.name }])}
  <div class="ckp-pathhead__row"><span class="ckp-pathhead__icon">${icon(c.icon)}</span><div><p class="ckp-kicker">${t("Path")}</p><h1>${esc(c.name)}</h1></div></div>
  <p class="ckp-pathhead__lead">${esc(c.description)}</p>
  <p class="ckp-pathhead__count">${c.articles.length === 1 ? "lesson" : "lessons"}</p>
</header>
<section class="ckp-latest ckp-latest--path">
  ${c.articles.length ? `<div class="ckp-cards">${c.articles.map((a) => card(ctx, a)).join("\n  ")}</div>` : empty(t("This path is being prepared."), t("Lessons for this path are being written and will appear here as soon as they are published."))}
</section>`;
  return layout(
    ctx,
    {
      title: `${c.name}: ${t("skill-learning guides")}`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: t("Home"), path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "path"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="ckp-lesson" style="--hue:${hue(a.cat)}">
  <header class="ckp-lesson__head">
    ${crumbs(ctx, [{ name: t("Home"), href: "/" }, { name: a.cat.name, href: a.cat.url }, { name: a.title }])}
    <p class="ckp-lesson__path"><a href="${a.cat.url}">${icon(a.cat.icon, "ckp-lesson__icon")}<span>${esc(a.cat.name)}</span></a></p>
    <h1 class="ckp-lesson__title">${esc(a.title)}</h1>
    <p class="ckp-lesson__lead">${esc(a.description)}</p>
    <p class="ckp-lesson__meta"><span>${t("By")}</span> <a href="/about/">${esc(site.author)}</a> · <span>${t("Published")}</span> <time datetime="${a.date}">${a.dateLabel}</time>${a.updated !== a.date ? ` · <span>${t("Updated")}</span> <time datetime="${a.updated}">${a.updatedLabel}</time>` : ""} · <span>${a.minutes} menit baca</span></p>
  </header>
  <div class="ckp-lesson__grid">
    <aside class="ckp-side">
      <div class="ckp-progress" role="presentation"><span class="ckp-progress__label">${t("Reading progress")}</span><span class="ckp-progress__track"><span class="ckp-progress__fill"></span></span></div>
      ${toc.length > 2 ? `<nav class="ckp-toc" aria-label="${t("Lesson map")}"><p class="ckp-toc__title">${t("Lesson map")}</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    </aside>
    <div class="ckp-prose">
${a.html}
      <aside class="ckp-note"><p><strong>${t("Editor's note.")}</strong> ${t("Everyone learns at a different pace. Adapt the advice in this lesson to your time, goals and circumstances, and do not hesitate to ask a teacher, mentor or professional when an important decision is involved.")}</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="ckp-latest ckp-latest--next" aria-labelledby="ckp-next-t">
  <header class="ckp-head"><p class="ckp-kicker">${t("Keep learning")}</p><h2 id="ckp-next-t">${t("Next lessons")}</h2></header>
  <div class="ckp-cards">${a.related.map((r) => card(ctx, r)).join("")}</div>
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
    "lesson"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const body = `
<article class="ckp-lesson ckp-lesson--page">
  <header class="ckp-lesson__head">
    ${crumbs(ctx, [{ name: t("Home"), href: "/" }, { name: p.title }])}
    <h1 class="ckp-lesson__title">${esc(p.title)}</h1>
    ${p.description ? `<p class="ckp-lesson__lead">${esc(p.description)}</p>` : ""}
    ${p.updated ? `<p class="ckp-lesson__meta"><span>${t("Last reviewed")}</span> <time datetime="${p.updated}">${ctx.fmtDate(p.updated)}</time></p>` : ""}
  </header>
  <div class="ckp-lesson__grid ckp-lesson__grid--single"><div class="ckp-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: t("Home"), path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="ckp-lost">
  <p class="ckp-lost__code" aria-hidden="true">404</p>
  <h1>${t("This page is not in the notebook yet")}</h1>
  <p>${t("The address may be mistyped or the page may have moved. Try starting from one of these learning paths:")}</p>
  <ul class="ckp-lost__list">${ctx.categories.map((c) => `<li><a class="path path--chip" href="${c.url}" style="--hue:${hue(c)}"><span class="path__icon">${icon(c.icon)}</span><span class="path__name">${ctx.esc(c.name)}</span></a></li>`).join("")}</ul>
</section>`;
  return layout(ctx, { title: t("Page not found"), description: t("The page you are looking for is not on CAKAP. Go back to the home page or choose one of the skill-learning paths."), path: "/404.html", noindex: true }, body, "lost");
}
