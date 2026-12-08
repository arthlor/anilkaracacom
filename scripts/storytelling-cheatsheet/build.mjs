// Builds the storytelling cheat sheet (public/storytelling-cheatsheet.html), one
// self-contained page, from the cards and prompts in the numbered .js files,
// the template page.html and the browser script 60-app.js. It checks the
// content first and writes nothing if a check fails. From the repo root:
//
//   npm run build:storytelling-cheatsheet
//
// Direct use: node build.mjs <out.html> [--site <page URL>] [--image <card URL>]
// Without --site, the page has no canonical URL, social tags or home link.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2];
if (!out || out.startsWith("--")) {
  console.log("usage: node build.mjs <out.html> [--site <page URL>] [--image <card URL>]");
  process.exit(1);
}
const flag = (name) => { const i = process.argv.indexOf(`--${name}`); return i > 2 ? process.argv[i + 1] || "" : ""; };
const site = flag("site");
const socialImage = flag("image");
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
const files = fs.readdirSync(dir).filter((f) => /^\d\d-.*\.js$/.test(f)).sort();
const dataFiles = files.filter((f) => !f.startsWith("60-"));

const ctx = {};
vm.createContext(ctx);
vm.runInContext(dataFiles.map(read).join("\n") + "\n;globalThis.__d = { CHAPTERS, C, P, DEMOS, SLOT_HINTS, SLOT_LABELS, ROLL_POOLS };", ctx, { filename: "data.js" });
const { CHAPTERS, C, P, DEMOS, SLOT_HINTS, SLOT_LABELS, ROLL_POOLS } = ctx.__d;

const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);

const chapterIds = new Set(CHAPTERS.map((c) => c.id));
const ids = new Set();
const EV_LEVELS = new Set(["Strong", "Moderate", "Mixed", "Weak", "Craft"]);
for (const ch of CHAPTERS) for (const f of ["id", "name", "short", "color", "tile", "blurb"]) if (!ch[f]) err(`chapter ${ch.id}: missing ${f}`);
for (const c of C) {
  if (ids.has(c.id)) err(`duplicate id ${c.id}`);
  ids.add(c.id);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id)) err(`bad id ${c.id}`);
  if (/^(ch-|p\d)/.test(c.id) || c.id === "prompts") err(`${c.id}: id collides with a page anchor`);
  for (const f of ["ch", "name", "line", "what", "bit", "ev", "flat", "sharp", "src"]) if (!c[f]) err(`${c.id}: missing ${f}`);
  if (!chapterIds.has(c.ch)) err(`${c.id}: unknown chapter ${c.ch}`);
  if (!EV_LEVELS.has(c.ev)) err(`${c.id}: bad evidence ${c.ev}`);
  if ((c.ch === "refuse") !== !!c.refuse) err(`${c.id}: refuse flag does not match the chapter`);
  if (c.demo && !DEMOS[c.demo]) err(`${c.id}: unknown demo ${c.demo}`);
  if (!Array.isArray(c.use) || !c.use.length) err(`${c.id}: no use list`);
  if (!Array.isArray(c.miss) || !c.miss.length) err(`${c.id}: no miss list`);
  if (!Array.isArray(c.rel) || c.rel.length < 2) warn(`${c.id}: fewer than 2 related concepts`);
}
for (const c of C) for (const r of c.rel || []) {
  if (!ids.has(r)) err(`${c.id}: related id ${r} does not exist`);
  if (r === c.id) err(`${c.id}: relates to itself`);
}
const usedDemos = new Set(C.map((c) => c.demo).filter(Boolean));
for (const k of Object.keys(DEMOS)) if (!usedDemos.has(k)) warn(`demo ${k} has no card`);
const demoUse = {};
for (const c of C) if (c.demo) demoUse[c.demo] = (demoUse[c.demo] || 0) + 1;
for (const [k, n] of Object.entries(demoUse)) if (n > 1) err(`demo ${k} is used by ${n} cards`);
for (const [k, d] of Object.entries(DEMOS)) for (const f of ["cap", "alt", "svg"]) if (!d[f]) err(`demo ${k}: missing ${f}`);

const SLOT = /\{([A-Z][A-Z0-9_]*)\}/g;
const pids = new Set();
for (const p of P) {
  if (pids.has(p.id)) err(`duplicate prompt ${p.id}`);
  pids.add(p.id);
  for (const u of p.uses || []) if (!ids.has(u)) err(`${p.id}: uses unknown concept ${u}`);
  for (const m of p.text.matchAll(SLOT)) {
    if (!SLOT_HINTS[m[1]]) err(`${p.id}: slot ${m[1]} has no hint`);
    if (!SLOT_LABELS[m[1]]) err(`${p.id}: slot ${m[1]} has no label`);
  }
}
if (!pids.has("p0") || !pids.has("p1")) err("p0 and p1 must exist");
for (const pool of ROLL_POOLS) for (const ch of pool) if (!chapterIds.has(ch)) err(`roll pool names unknown chapter ${ch}`);
for (const c of C) for (const m of (c.bit || "").matchAll(SLOT)) {
  if (!SLOT_HINTS[m[1]]) err(`${c.id}: slot ${m[1]} in the bit has no hint`);
  if (!SLOT_LABELS[m[1]]) err(`${c.id}: slot ${m[1]} in the bit has no label`);
}

const words = (s) => s.split(/\s+/).filter(Boolean).length;
const sentences = (s) => s.replace(/`[^`]*`/g, "code").split(/(?<=[.!?])\s+(?=[A-Z0-9"])/).filter(Boolean);
const contraction = /\b(\w+n['’]t|\w+['’](re|ve|ll|d|m)|it['’]s|that['’]s|there['’]s|here['’]s|what['’]s|let['’]s|who['’]s|he['’]s|she['’]s)\b/i;
const modal = /\b(should|may|might|could|would)\b/i;
function prose(where, text, limit) {
  if (!text) return;
  if (/[—–]/.test(text)) err(`${where}: em or en dash`);
  if (/;/.test(text)) warn(`${where}: semicolon`);
  const c = text.match(contraction);
  if (c) warn(`${where}: contraction "${c[0]}"`);
  const m = text.replace(/"[^"]*"/g, "").replace(/“[^”]*”/g, "").match(modal);
  if (m) warn(`${where}: modal "${m[0]}"`);
  if (limit) for (const s of sentences(text)) if (words(s) > limit) warn(`${where}: ${words(s)} words: ${s.slice(0, 70)}`);
}
for (const c of C) {
  prose(`${c.id}.line`, c.line);
  if (words(c.line) > 6) warn(`${c.id}.line: ${words(c.line)} words`);
  prose(`${c.id}.what`, c.what, 28);
  prose(`${c.id}.bit`, c.bit, 22);
  (c.use || []).forEach((u, i) => prose(`${c.id}.use${i}`, u, 28));
  (c.miss || []).forEach((u, i) => prose(`${c.id}.miss${i}`, u, 28));
  prose(`${c.id}.evn`, c.evn);
  for (const f of ["flat", "sharp"]) {
    if (c[f] && /[—–]/.test(c[f])) err(`${c.id}.${f}: em or en dash`);
    if (c[f] && words(c[f]) > 30) warn(`${c.id}.${f}: ${words(c[f])} words`);
  }
}
for (const ch of CHAPTERS) { prose(`chapter ${ch.id}`, ch.blurb, 28); prose(`chapter ${ch.id}.tile`, ch.tile); }
for (const p of P) { prose(`${p.id}.when`, p.when, 28); prose(`${p.id}.text`, p.text); }
for (const [k, d] of Object.entries(DEMOS)) { prose(`demo ${k}.cap`, d.cap, 28); prose(`demo ${k}.alt`, d.alt, 28); }

const PAGE_TITLE = "Storytelling cheat sheet: quest, story and lore terms for AI prompts";
const SOCIAL_TITLE = "Storytelling cheat sheet: unslop your quests, story and lore";
const SITE = { name: "Anıl Karaca", handle: "@anilkaraca17" };
const description = () => `${C.length} concepts from story craft, quest design, lore and the psychology of play. Each has a before and after example, an evidence rating and one line to paste into your AI prompt.`;
function headMeta() {
  if (!site) return "";
  const imageAlt = `${SOCIAL_TITLE}. ${C.length} concepts and ${P.length} prompts for game writers who work with AI.`;
  const tags = [
    `<link rel="canonical" href="${esc(site)}">`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    `<link rel="author" href="/about/">`,
    `<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)} — Articles" href="/rss.xml">`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(SITE.name)}">`,
    `<meta property="og:locale" content="en_US">`,
    `<meta property="og:url" content="${esc(site)}">`,
    `<meta property="og:title" content="${esc(SOCIAL_TITLE)}">`,
    `<meta property="og:description" content="${esc(description())}">`,
    `<meta name="twitter:card" content="${socialImage ? "summary_large_image" : "summary"}">`,
    `<meta name="twitter:site" content="${esc(SITE.handle)}">`,
    `<meta name="twitter:creator" content="${esc(SITE.handle)}">`,
    `<meta name="twitter:title" content="${esc(SOCIAL_TITLE)}">`,
    `<meta name="twitter:description" content="${esc(description())}">`
  ];
  if (socialImage) tags.push(
    `<meta property="og:image" content="${esc(socialImage)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}">`,
    `<meta name="twitter:image" content="${esc(socialImage)}">`,
    `<meta name="twitter:image:alt" content="${esc(imageAlt)}">`
  );
  tags.push(structuredData());
  return "\n" + tags.join("\n");
}

// The first publication date of the page. Change it only for a new edition.
const PUBLISHED = "2026-12-05";

// JSON-LD: the page, its author (the same person as on the rest of the site)
// and every concept as a defined term with its own anchor, so search engines
// and AI assistants can cite one concept by its URL.
function structuredData() {
  const origin = new URL(site).origin;
  const person = { "@type": "Person", "@id": `${origin}/#person`, name: SITE.name, alternateName: "Anil Karaca", url: origin };
  const plain = (s) => String(s).replace(/`/g, "");
  const graph = [
    {
      "@type": "WebPage",
      "@id": `${site}#page`,
      url: site,
      name: PAGE_TITLE,
      headline: SOCIAL_TITLE,
      description: description(),
      inLanguage: "en",
      datePublished: PUBLISHED,
      author: person,
      publisher: person,
      isPartOf: { "@type": "WebSite", "@id": `${origin}/#website`, name: SITE.name, url: origin },
      ...(socialImage && { image: socialImage, primaryImageOfPage: socialImage }),
      about: ["Game writing", "Quest design", "Narrative design", "Worldbuilding", "Writing prompts for AI"],
      audience: { "@type": "Audience", audienceType: "Game writers and narrative designers who work with AI" },
      mainEntity: { "@id": `${site}#concepts` }
    },
    {
      "@type": "DefinedTermSet",
      "@id": `${site}#concepts`,
      name: "Storytelling concepts for game writers",
      hasDefinedTerm: C.map((c) => ({
        "@type": "DefinedTerm",
        "@id": `${site}#${c.id}`,
        name: c.name,
        ...(c.aka?.length && { alternateName: c.aka }),
        description: plain(c.line),
        url: `${site}#${c.id}`
      }))
    }
  ];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const icon = (name, cls = "ic") => `<svg class="${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const byId = new Map(C.map((c) => [c.id, c]));
const chapterById = new Map(CHAPTERS.map((ch) => [ch.id, ch]));
const inChapter = (id) => C.filter((c) => c.ch === id);

const EVIDENCE = {
  Strong: { label: "Strong evidence", long: "Many studies or a meta-analysis agree, and the effect replicates." },
  Moderate: { label: "Moderate evidence", long: "Good studies support it. The size of the effect or its limits are not settled." },
  Mixed: { label: "Mixed evidence", long: "Some studies support it and others do not. Use it as a guard, not as a law." },
  Weak: { label: "Weak evidence", long: "The original finding failed to replicate, or no good study tested it. The card says what still holds." },
  Craft: { label: "Craft knowledge", long: "Writers and designers learned it in practice. It is tested by use, not by experiment." }
};
const DARK_LONG = "It works against the player. The card names an honest pattern that gives a similar good feeling.";
const HAND = ["dramatic-question", "three-clue-rule", "curiosity-gap", "reward-prediction-error"];
const TRY = ["fetch quest", "players quit", "lore dump", "dialogue", "villain"];

const stroke = (body) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${body}</svg>`;
const bars = (n) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'>${[[1, 10, 5], [5, 7, 8], [9, 4, 11], [13, 1, 14]].map(([x, y, h], i) => `<rect x='${x}' y='${y}' width='2.6' height='${h}' rx='1'${i < n ? "" : " fill-opacity='0.25'"}/>`).join("")}</svg>`;
const MASKS = {
  check: stroke("<path d='m5 12.5 4.5 4.5L19 7.5'/>"),
  x: stroke("<path d='M6.5 6.5l11 11M17.5 6.5l-11 11'/>"),
  plus: stroke("<path d='M12 5v14M5 12h14'/>"),
  copy: stroke("<rect x='9' y='9' width='11' height='11' rx='2.5'/><path d='M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9'/>"),
  link: stroke("<path d='M10 13.5a4 4 0 0 0 5.7.3l3-3a4 4 0 0 0-5.7-5.6l-1.5 1.5'/><path d='M14 10.5a4 4 0 0 0-5.7-.3l-3 3a4 4 0 0 0 5.7 5.6l1.5-1.5'/>"),
  chev: stroke("<path d='m9 6 6 6-6 6'/>"),
  spark: stroke("<path d='M12 3.5c.6 4.4 2.1 5.9 6.5 6.5-4.4.6-5.9 2.1-6.5 6.5-.6-4.4-2.1-5.9-6.5-6.5 4.4-.6 5.9-2.1 6.5-6.5Z'/><path d='M18.5 15.5c.3 1.9.8 2.4 2.5 2.7-1.7.3-2.2.8-2.5 2.7-.3-1.9-.8-2.4-2.5-2.7 1.7-.3 2.2-.8 2.5-2.7Z'/>"),
  replay: stroke("<path d='M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9'/><path d='M4.5 4.5V9H9'/>"),
  info: stroke("<circle cx='12' cy='12' r='8.8'/><path d='M12 11v5.2'/><path d='M12 7.7h.01'/>"),
  stack: stroke("<path d='m12 3.5 8.5 4.7-8.5 4.7-8.5-4.7L12 3.5Z'/><path d='m3.5 12.6 8.5 4.7 8.5-4.7'/><path d='m3.5 16.6 8.5 4.7 8.5-4.7'/>"),
  craft: stroke("<path d='M12 21 6.8 12.8 9 4.5h6l2.2 8.3L12 21Z'/><path d='M12 21v-6.6'/><circle cx='12' cy='12.4' r='1.8'/>"),
  refuse: stroke("<path d='M12 3.2 19.5 6v5.6c0 4.5-3.1 8.1-7.5 9.3-4.4-1.2-7.5-4.8-7.5-9.3V6L12 3.2Z'/><path d='m9.3 9.3 5.4 5.4M14.7 9.3l-5.4 5.4'/>"),
  ev4: bars(4),
  ev3: bars(3),
  ev2: bars(2),
  ev1: bars(1)
};
const maskCss = ":root {\n" + Object.entries(MASKS).map(([k, v]) => `  --m-${k}: url("data:image/svg+xml,${v.replace(/[<>#"%]/g, (ch) => encodeURIComponent(ch))}");`).join("\n") + "\n}";

for (const id of HAND) if (!byId.has(id)) err(`hand card ${id} does not exist`);
const haystack = new Map(C.map((c) => [c.id, [c.name, c.line, c.what, c.bit, c.flat, c.sharp, c.seen, c.src, c.evn, (c.use || []).join(" "), (c.miss || []).join(" "), (c.aka || []).join(" ")].join(" ").toLowerCase()]));
const tryHits = TRY.map((q) => [q, C.filter((c) => q.split(" ").every((t) => haystack.get(c.id).includes(t))).length]);
for (const [q, n] of tryHits) if (!n) err(`example search "${q}" finds nothing`);

function figure(c) {
  const d = DEMOS[c.demo];
  return `<figure class="diagram" data-demo="${c.demo}">
<div class="art" role="img" aria-label="${esc(d.alt)}">${d.svg}</div>
<figcaption><span>${esc(cap(d.cap))}</span><button type="button" class="icon-btn i js-only" data-replay aria-label="Replay the diagram"></button></figcaption>
</figure>`;
}

function card(c) {
  const name = esc(c.name);
  const list = (xs) => `<ul>${xs.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`;
  const facts = [
    c.aka && c.aka.length ? ["Also called", c.aka.map(esc).join(", ")] : null,
    c.seen ? ["Seen in", inline(c.seen)] : null,
    ["Source", inline(c.src)],
    c.evn ? ["About the evidence", inline(c.evn)] : null
  ].filter(Boolean).map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("");
  const rel = c.rel.map((id) => `<a href="#${id}">${esc(byId.get(id).name)}</a>`).join("");
  return `<article class="card${c.refuse ? " refuse" : ""}" id="${c.id}" data-ev="${c.ev}"${c.demo ? " data-demo" : ""}>
<div class="card-head">
<div class="card-title"><h3>${name}</h3><p class="tag">${esc(cap(c.line))}</p></div>
<div class="badges">${c.refuse ? `<span class="ev i dark" data-l="Dark">Dark pattern</span>` : ""}<span class="ev i" data-l="${c.ev}">${EVIDENCE[c.ev].label}</span></div>
</div>
<p class="what">${inline(c.what)}</p>
${c.demo ? figure(c) : ""}
<div class="ex">
<div class="before"><p class="ex-label i">${c.refuse ? "Dark pattern" : "Before"}</p><p>${inline(c.flat)}</p></div>
<div class="after"><p class="ex-label i">${c.refuse ? "Honest version" : "After"}</p><p>${inline(c.sharp)}</p></div>
</div>
<div class="line">
<div class="line-head"><span class="i">${c.refuse ? "Paste into your prompt as a guard" : "Paste into your prompt"}</span><button type="button" class="copy i js-only" data-copy-concept="${c.id}" aria-label="Copy the prompt line of ${name}"><span>Copy</span></button></div>
<p class="line-text">${inline(c.bit)}</p>
</div>
<details class="more">
<summary class="i">${c.refuse ? "The honest pattern, how it sneaks in, and source" : "How to use it, common mistakes and source"}</summary>
<div class="more-body">
<div><h4>${c.refuse ? "The honest pattern" : "How to use it"}</h4>${list(c.use)}</div>
<div><h4>${c.refuse ? "How it sneaks in" : "Common mistakes"}</h4>${list(c.miss)}</div>
<dl class="facts">${facts}</dl>
</div>
</details>
<div class="card-foot">
<div class="rel"><span>Related</span>${rel}</div>
<div class="actions js-only"><button type="button" class="icon-btn i" data-link="${c.id}" aria-label="Link to ${name}"></button><button type="button" class="add i" data-pick="${c.id}" aria-pressed="false"><span class="off">Add to prompt</span><span class="on">Added</span></button></div>
</div>
</article>`;
}

function note(ch) {
  return `<details class="note"><summary class="i"><span>${esc(ch.noteTitle)}</span></summary><div class="note-body">${ch.note}</div></details>`;
}

function chapter(ch) {
  const list = inChapter(ch.id);
  return `<section class="chapter" id="ch-${ch.id}" data-chapter="${ch.id}" style="--c:${ch.color}" aria-labelledby="h-${ch.id}">
<header class="ch-head"><div class="ch-icon" aria-hidden="true">${icon("i-" + ch.id)}</div><h2 id="h-${ch.id}">${esc(ch.name)}</h2><p class="ch-blurb">${inline(ch.blurb)}</p><p class="ch-count">${list.length} concepts</p></header>
${ch.note ? note(ch) : ""}
<div class="cards">
${list.map(card).join("\n")}
</div>
</section>`;
}

const slotHtml = (text) => esc(text).replace(SLOT, '<span class="slot">{$1}</span>');
function prompt(p) {
  const uses = (p.uses || []).map((id) => `<a href="#${id}">${esc(byId.get(id).name)}</a>`).join(", ");
  return `<article class="prompt${p.id === "p0" ? " first" : ""}" id="${p.id}"${uses ? ` data-uses="${p.uses.join(" ")}"` : ""}>
<div class="p-head"><span class="pid">${p.id.toUpperCase()}</span><h3>${esc(p.title)}</h3></div>
<p class="when">${inline(p.when)}</p>
<details class="ptext"><summary class="i">Full prompt text</summary><div class="pre">${slotHtml(p.text)}</div></details>
${uses ? `<p class="uses">Works well with ${uses}.</p>` : ""}
<div class="p-actions js-only"><button type="button" class="btn sm i" data-copy-prompt="${p.id}"><span>Copy the prompt</span></button>${p.id === "p0" ? "" : `<button type="button" class="btn sm i" data-open-task="${p.id}"><span>Open in the builder</span></button>`}</div>
</article>`;
}
function library() {
  return `<section class="chapter library" id="prompts" data-chapter="prompts" style="--c:var(--c-prompts)" aria-labelledby="h-prompts">
<header class="ch-head"><div class="ch-icon" aria-hidden="true">${icon("i-prompts")}</div><h2 id="h-prompts">Prompt library</h2><p class="ch-blurb">Full prompts for common story tasks. Paste P0 first in each session, then one task prompt. A word in capitals between braces, such as <span class="slot">{GAME}</span>, is a blank to fill in.</p><p class="ch-count">${P.length} prompts</p></header>
<div class="plist">
${P.map(prompt).join("\n")}
</div>
</section>`;
}

function toc() {
  const items = CHAPTERS.map((ch) => {
    const list = inChapter(ch.id);
    return `<li data-ch="${ch.id}" style="--c:${ch.color}"><a class="ch-link" href="#ch-${ch.id}">${icon("i-" + ch.id)}<span>${esc(ch.name)}</span><span class="n">${list.length}</span></a><ol class="sub">${list.map((c) => `<li><a href="#${c.id}" data-for="${c.id}">${esc(c.name)}</a></li>`).join("")}</ol></li>`;
  });
  items.push(`<li data-ch="prompts" style="--c:var(--c-prompts)"><a class="ch-link" href="#prompts">${icon("i-prompts")}<span>Prompt library</span><span class="n">${P.length}</span></a><ol class="sub">${P.map((p) => `<li><a href="#${p.id}" data-for="${p.id}">${esc(p.title)}</a></li>`).join("")}</ol></li>`);
  return `<ol>${items.join("")}</ol>`;
}

const chips = CHAPTERS.map((ch) => `<a href="#ch-${ch.id}" data-ch="${ch.id}" style="--c:${ch.color}">${icon("i-" + ch.id)}${esc(ch.short)}</a>`).join("") +
  `<a href="#prompts" data-ch="prompts" style="--c:var(--c-prompts)">${icon("i-prompts")}Prompts</a>`;
const tiles = CHAPTERS.map((ch) => `<li class="tile" style="--c:${ch.color}"><a href="#ch-${ch.id}"><span class="tile-ic" aria-hidden="true">${icon("i-" + ch.id)}</span><b>${esc(ch.name)}</b><span class="tile-d">${esc(ch.tile)}</span><span class="tile-n">${inChapter(ch.id).length} concepts</span></a></li>`).join("");
const hcard = (c, i) => {
  const ch = chapterById.get(c.ch);
  return `<a class="hcard" href="#${c.id}" style="--c:${ch.color};--i:${i}"><span class="hc-ch"><span class="hc-ic" aria-hidden="true">${icon("i-" + ch.id)}</span>${esc(ch.short)}</span><span class="hc-name">${esc(c.name)}</span><span class="hc-line">${esc(cap(c.line))}</span></a>`;
};
const legend = Object.entries(EVIDENCE).map(([k, e]) => `<dt class="i" data-l="${k}">${e.label}</dt><dd>${e.long}</dd>`).join("") +
  `<dt class="i bad" data-l="Dark">Dark pattern</dt><dd>${DARK_LONG}</dd>`;
const tryButtons = TRY.map((q) => `<button type="button" data-try="${esc(q)}">${esc(q)}</button>`).join("");

const data = {
  chapters: CHAPTERS.map(({ id, name, short, color }) => ({ id, name, short, color })),
  hints: SLOT_HINTS,
  labels: SLOT_LABELS,
  pools: ROLL_POOLS
};
const json = JSON.stringify(data).replace(/</g, "\\u003c");

const perChapter = Object.fromEntries(CHAPTERS.map((ch) => [ch.id, inChapter(ch.id).length]));
console.log(`concepts ${C.length}`, perChapter, `prompts ${P.length}`, `demos ${Object.keys(DEMOS).length} (${usedDemos.size} used)`);
const evCount = {};
for (const c of C) evCount[c.ev] = (evCount[c.ev] || 0) + 1;
console.log("evidence", evCount, "example searches", Object.fromEntries(tryHits));
for (const w of warns) console.log("warn:", w);
for (const e of errors) console.log("ERROR:", e);

if (out) {
  if (errors.length) { console.log("not built: fix the errors"); process.exit(1); }
  const app = read("60-app.js");
  if (/<\/script/i.test(app)) { console.log("ERROR: the app script contains a closing script tag"); process.exit(1); }
  const values = {
    TITLE: esc(PAGE_TITLE),
    DESCRIPTION: esc(description()),
    HEADMETA: headMeta(),
    BYLINE: site ? `Made by <a href="/">${esc(SITE.name)}</a>. ` : "",
    COUNT: String(C.length),
    PCOUNT: String(P.length),
    DCOUNT: String(usedDemos.size),
    CHIPS: chips,
    TRY: tryButtons,
    HAND: HAND.map((id, i) => hcard(byId.get(id), i)).join(""),
    TILES: tiles,
    TOC: toc(),
    LEGEND: legend,
    CHAPTERS: CHAPTERS.map(chapter).join("\n"),
    PROMPTS: library(),
    DATA: json,
    MASKS: maskCss,
    APP: app
  };
  const template = read("page.html");
  const missing = [...template.matchAll(/\{\{([A-Z]+)\}\}/g)].map((m) => m[1]).filter((k) => !(k in values));
  if (missing.length) { console.log("ERROR: unknown placeholders", missing); process.exit(1); }
  const html = template.replace(/\{\{([A-Z]+)\}\}/g, (all, k) => values[k]);
  fs.writeFileSync(out, html);
  console.log(`built ${out}: ${html.length} characters`);
}
process.exit(errors.length ? 1 : 0);
