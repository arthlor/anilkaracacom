(() => {
  "use strict";
  const STORE = "story-cheatsheet:v1";
  const SLOT = /\{([A-Z][A-Z0-9_]*)\}/g;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const DATA = JSON.parse($("#sheet-data").textContent);
  const chapterById = new Map(DATA.chapters.map((ch) => [ch.id, ch]));

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const text = (sel, root) => (root.querySelector(sel) || { textContent: "" }).textContent;
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  const icon = (name, cls = "ic") => `<svg class="${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const behavior = () => (motion.matches ? "auto" : "smooth");

  const header = $(".top");
  const toolbar = $("#toolbar");
  const dialog = $("#builder");
  const search = $("#q");
  const searchHint = search.placeholder;
  const narrow = window.matchMedia("(max-width: 480px)");
  const fitSearchHint = () => { search.placeholder = narrow.matches ? "Search the cheat sheet" : searchHint; };
  fitSearchHint();
  narrow.addEventListener("change", fitSearchHint);
  const toc = $("#toc");
  const library = $("#prompts");
  const cards = $$("article.card");
  const prompts = $$("article.prompt");
  const sections = $$("section.chapter:not(.library)");
  const tocItems = $$(".sub a", toc);
  const tocChapters = $$(":scope > ol > li", toc);
  const chipLinks = $$("#chips a");
  const evButtons = $$(".seg [data-ev]");

  const concepts = cards.map((el) => ({
    id: el.id,
    ch: el.closest("[data-chapter]").dataset.chapter,
    name: text("h3", el),
    line: lowerFirst(text(".tag", el)),
    bit: text(".line-text", el),
    refuse: el.classList.contains("refuse")
  }));
  const promptList = prompts.map((el) => ({
    id: el.id,
    title: text("h3", el),
    when: text(".when", el),
    text: text(".pre", el),
    uses: (el.dataset.uses || "").split(" ").filter(Boolean)
  }));
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const promptById = new Map(promptList.map((p) => [p.id, p]));

  const state = load();
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || "{}");
      return { picks: new Set((raw.picks || []).filter((id) => byId.has(id))), slots: raw.slots || {}, task: raw.task || "p1" };
    } catch {
      return { picks: new Set(), slots: {}, task: "p1" };
    }
  }
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ picks: [...state.picks], slots: state.slots, task: state.task }));
    } catch {}
  }

  const setHeader = () => document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
  setHeader();
  if ("ResizeObserver" in window) new ResizeObserver(setHeader).observe(header);

  const live = $("#announce");
  function announce(message) {
    live.textContent = "";
    requestAnimationFrame(() => { live.textContent = message; });
  }
  let toastTimer = 0;
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.setAttribute("data-show", "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.removeAttribute("data-show"), 3200);
  }

  async function writeClipboard(text, near) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0";
    ((near && near.closest("dialog")) || document.body).append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    area.remove();
    if (near) near.focus({ preventScroll: true });
    return ok;
  }
  function flash(button, ok) {
    const label = $("span", button);
    if (label && !("label" in button.dataset)) button.dataset.label = label.textContent;
    button.dataset.state = ok ? "copied" : "failed";
    if (label) label.textContent = ok ? "Copied" : "Copy failed";
    clearTimeout(button.flashTimer);
    button.flashTimer = setTimeout(() => {
      delete button.dataset.state;
      if (label) label.textContent = button.dataset.label;
    }, 1800);
  }
  async function copy(text, button, what) {
    const ok = await writeClipboard(text, button);
    flash(button, ok);
    if (ok) announce(`Copied ${what} to the clipboard.`);
    else toast("The browser blocked the clipboard. Select the text and copy it by hand.");
    return ok;
  }

  const hasDemo = new Set(cards.filter((el) => el.hasAttribute("data-demo")).map((el) => el.id));
  const cardText = new Map(cards.map((el) => {
    const parts = $$("h3, .tag, .what, figcaption span, .ex p:not(.ex-label), .line-text, .more-body li, .more-body dd", el).map((n) => n.textContent);
    parts.push(chapterById.get(byId.get(el.id).ch).name);
    return [el.id, norm(parts.join(" "))];
  }));
  const promptText = new Map(promptList.map((p) => [p.id, norm([p.title, p.when, p.text].join(" "))]));
  const sectionOf = (ch) => (ch === "prompts" ? library : document.getElementById("ch-" + ch));

  const filter = { q: "", ev: "all", demo: false };
  const isActive = () => filter.q.trim() !== "" || filter.ev !== "all" || filter.demo;
  function applyFilter() {
    const terms = norm(filter.q).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const el of cards) {
      const ok = (filter.ev === "all" || el.dataset.ev === filter.ev) &&
        (!filter.demo || hasDemo.has(el.id)) &&
        terms.every((t) => cardText.get(el.id).includes(t));
      el.hidden = !ok;
      if (ok) shown++;
    }
    for (const section of sections) section.hidden = !$$("article.card", section).some((el) => !el.hidden);
    let pshown = 0;
    for (const el of prompts) {
      const ok = terms.every((t) => promptText.get(el.id).includes(t));
      el.hidden = !ok;
      if (ok) pshown++;
    }
    library.hidden = pshown === 0;

    const active = isActive();
    document.documentElement.classList.toggle("is-filtering", active);
    toc.classList.toggle("filtering", active);
    for (const a of tocItems) a.parentElement.hidden = document.getElementById(a.dataset.for).hidden;
    for (const li of tocChapters) li.hidden = sectionOf(li.dataset.ch).hidden;
    for (const a of chipLinks) a.hidden = sectionOf(a.dataset.ch).hidden;
    $("#empty").hidden = shown + pshown > 0;
    $(".status [data-clear]").hidden = !active;
    const found = [shown ? count(shown, "concept", "concepts") : "", terms.length && pshown ? count(pshown, "prompt", "prompts") : ""].filter(Boolean);
    $("#status-text").textContent = !active ? ""
      : !found.length ? "Nothing matches."
      : `${found.join(" and ")} ${found.length === 1 && shown + (terms.length ? pshown : 0) === 1 ? "matches" : "match"}.`;
  }
  function showResults() {
    const top = toolbar.getBoundingClientRect().top;
    if (top < header.offsetHeight - 1 || top > window.innerHeight * 0.66) toolbar.scrollIntoView({ block: "start", behavior: behavior() });
  }
  function setEv(value) {
    filter.ev = value;
    evButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ev === value)));
    applyFilter();
  }
  function setQuery(value) {
    search.value = value;
    filter.q = value;
    applyFilter();
    showResults();
  }
  function clearFilters() {
    filter.q = "";
    filter.demo = false;
    search.value = "";
    $("#only-demo").checked = false;
    setEv("all");
  }

  function syncPick(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const on = state.picks.has(id);
    el.toggleAttribute("data-picked", on);
    const button = $(".add", el);
    if (button) button.setAttribute("aria-pressed", String(on));
  }
  function renderTray() {
    const n = state.picks.size;
    $("#tray").toggleAttribute("data-empty", n === 0);
    $("#tray-count").textContent = count(n, "concept", "concepts");
    $("#tray-names").textContent = [...state.picks].map((id) => byId.get(id).name).join(", ");
  }
  function togglePick(id, on = !state.picks.has(id)) {
    if (on) state.picks.add(id);
    else state.picks.delete(id);
    syncPick(id);
    renderTray();
    save();
    if (dialog.open) renderBuilder();
  }
  function clearPicks() {
    const n = state.picks.size;
    for (const id of [...state.picks]) togglePick(id, false);
    announce(`Removed ${count(n, "concept", "concepts")} from the prompt.`);
  }

  function slotsOf(text) {
    const found = [];
    for (const m of text.matchAll(SLOT)) if (!found.includes(m[1])) found.push(m[1]);
    return found;
  }
  const fillSlots = (text) => text.replace(SLOT, (all, name) => (state.slots[name] || "").trim() || all);
  const taskOf = () => (state.task !== "p0" && promptById.get(state.task)) || promptById.get("p1");
  function assemble() {
    const task = taskOf();
    const picks = [...state.picks].map((id) => byId.get(id));
    const craft = picks.filter((c) => !c.refuse);
    const guards = picks.filter((c) => c.refuse);
    const parts = [promptById.get("p0").text, task.text];
    if (craft.length) {
      parts.push("Apply these concepts. Each name is a known technique. Follow each instruction.\n\n" +
        craft.map((c, i) => `${i + 1}. ${c.name} (${c.line}): ${c.bit}`).join("\n"));
    }
    if (guards.length) {
      parts.push("Guard against these dark patterns. If your draft contains one, replace it with the honest pattern and say where.\n\n" +
        guards.map((c, i) => `${i + 1}. ${c.name}: ${c.bit}`).join("\n"));
    }
    if (craft.length + guards.length > 1) {
      parts.push("If two instructions conflict, follow the task prompt first. Name each conflict that you found in one line at the end.");
    }
    return fillSlots(parts.join("\n\n---\n\n"));
  }
  function updateOutput() {
    const text = assemble();
    $("#b-out").value = text;
    const open = slotsOf(text).length;
    const words = text.split(/\s+/).filter(Boolean).length;
    $("#b-hint").textContent = `${words} words. ${open ? `${count(open, "blank is", "blanks are")} still empty.` : "All blanks are filled in."}`;
  }
  function field(name) {
    return `<label><span>${esc(DATA.labels[name] || name)}<code aria-hidden="true">{${name}}</code></span><input type="text" data-slot="${name}" value="${esc(state.slots[name] || "")}" placeholder="${esc(DATA.hints[name] || "")}" autocomplete="off"></label>`;
  }
  function renderBuilder() {
    const task = taskOf();
    state.task = task.id;
    $("#b-task").value = task.id;
    $("#b-when").textContent = task.when;

    const picks = [...state.picks];
    const picked = $("#b-picked");
    const chipFocus = $$("button", picked).indexOf(document.activeElement);
    picked.innerHTML = picks.length
      ? picks.map((id) => `<button type="button" data-unpick="${id}" aria-label="Remove ${esc(byId.get(id).name)}">${esc(byId.get(id).name)}${icon("i-x")}</button>`).join("")
      : `<p class="none">None yet. Add concepts from the cards, or add the ones that this task suggests.</p>`;
    if (chipFocus >= 0) {
      const chips = $$("button", picked);
      (chips[Math.min(chipFocus, chips.length - 1)] || $("#b-task")).focus();
    }
    const suggested = task.uses.filter((id) => byId.has(id) && !state.picks.has(id));
    const suggest = $("#b-suggest");
    suggest.hidden = suggested.length === 0;
    $("span", suggest).textContent = `Add the ${count(suggested.length, "concept", "concepts")} that this task suggests`;

    const game = slotsOf(promptById.get("p0").text);
    const own = slotsOf(task.text + "\n" + picks.map((id) => byId.get(id).bit).join("\n")).filter((name) => !game.includes(name));
    const focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.slot : null;
    $("#b-slots").innerHTML =
      (own.length ? `<fieldset><legend>This task</legend>${own.map(field).join("")}</fieldset>` : "") +
      `<fieldset><legend>Your game</legend><p class="note-line">Fill these in once. They stay the same for every task.</p>${game.map(field).join("")}</fieldset>`;
    if (focused) {
      const again = $(`#b-slots input[data-slot="${focused}"]`);
      if (again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    }
    updateOutput();
  }
  function openBuilder(taskId) {
    if (taskId && taskId !== "p0" && promptById.has(taskId)) {
      state.task = taskId;
      save();
    }
    renderBuilder();
    if (!dialog.open) dialog.showModal();
  }

  let hand = $$("#hand .hcard").map((a) => decodeURIComponent(a.hash.slice(1)));
  function hcard(c, i) {
    const ch = chapterById.get(c.ch);
    return `<a class="hcard" href="#${c.id}" style="--c:${ch.color};--i:${i}"><span class="hc-ch"><span class="hc-ic" aria-hidden="true">${icon("i-" + ch.id)}</span>${esc(ch.short)}</span><span class="hc-name">${esc(c.name)}</span><span class="hc-line">${esc(cap(c.line))}</span></a>`;
  }
  function deal() {
    hand = DATA.pools.map((chapters, i) => {
      const pool = concepts.filter((c) => chapters.includes(c.ch) && !c.refuse && c.id !== hand[i]);
      return pool[Math.floor(Math.random() * pool.length)].id;
    });
    const el = $("#hand");
    el.innerHTML = hand.map((id, i) => hcard(byId.get(id), i)).join("");
    el.classList.remove("dealing");
    void el.offsetWidth;
    el.classList.add("dealing");
    announce("New recipe: " + hand.map((id) => byId.get(id).name).join(", ") + ".");
  }
  function buildHand() {
    for (const id of hand) state.picks.add(id);
    for (const id of hand) syncPick(id);
    renderTray();
    save();
    openBuilder("p1");
  }

  function play(figure) {
    if (!figure) return;
    figure.classList.add("reset");
    void figure.offsetWidth;
    figure.classList.remove("reset");
    figure.classList.add("on");
  }
  function setupDiagrams() {
    if (!("IntersectionObserver" in window)) return;
    const figures = $$(".diagram");
    figures.forEach((f) => f.classList.add("armed"));
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        play(e.target);
        io.unobserve(e.target);
      }
    }, { threshold: 0.5 });
    figures.forEach((f) => io.observe(f));
  }

  function keepVisible(link) {
    if (toc.scrollHeight <= toc.clientHeight + 1) return;
    const top = link.offsetTop;
    if (top < toc.scrollTop + 32 || top > toc.scrollTop + toc.clientHeight - 48) toc.scrollTo({ top: Math.max(0, top - toc.clientHeight / 3) });
  }
  function setupSpy() {
    if (!("IntersectionObserver" in window)) return;
    const links = new Map(tocItems.map((a) => [a.dataset.for, a]));
    const items = new Map(tocChapters.map((li) => [li.dataset.ch, li]));
    const chipBy = new Map(chipLinks.map((a) => [a.dataset.ch, a]));
    const chipRow = $("#chips");
    let current = "";
    let currentCh = "";
    function setActive(id, ch) {
      if (id !== current) {
        if (links.has(current)) links.get(current).removeAttribute("aria-current");
        current = id;
        if (links.has(id)) {
          links.get(id).setAttribute("aria-current", "location");
          keepVisible(links.get(id));
        }
      }
      if (ch === currentCh) return;
      if (items.has(currentCh)) items.get(currentCh).classList.remove("active");
      if (chipBy.has(currentCh)) chipBy.get(currentCh).removeAttribute("aria-current");
      currentCh = ch;
      if (items.has(ch)) {
        items.get(ch).classList.add("active");
        if (!id) keepVisible(items.get(ch).firstElementChild);
      }
      if (chipBy.has(ch)) {
        const chip = chipBy.get(ch);
        chip.setAttribute("aria-current", "location");
        if (chipRow.scrollWidth > chipRow.clientWidth) chipRow.scrollTo({ left: Math.max(0, chip.offsetLeft - 16), behavior: behavior() });
      }
    }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target;
        if (el.matches(".hero, .map")) setActive("", "");
        else if (el.matches(".ch-head")) setActive("", el.closest("[data-chapter]").dataset.chapter);
        else setActive(el.id, el.closest("[data-chapter]").dataset.chapter);
      }
    }, { rootMargin: "-22% 0px -72% 0px" });
    [$(".hero"), $(".map"), ...$$(".ch-head"), ...cards, ...prompts].forEach((el) => io.observe(el));
  }

  function targetOf(hash) {
    try {
      return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    } catch {
      return null;
    }
  }
  const isHidden = (el) => el.hidden || !!el.closest("[hidden]");
  function revealHash() {
    const el = targetOf(location.hash);
    if (el && isHidden(el)) {
      clearFilters();
      el.scrollIntoView();
    }
  }
  function linkTo(id, button) {
    if (window.self !== window.top) {
      location.hash = id;
      toast("The address of this page now opens this card. Copy it from the address bar or the Share menu.");
      return;
    }
    copy(location.href.split("#")[0] + "#" + id, button, "the link").then((ok) => { if (ok) toast("Link copied."); });
  }

  $("#b-task").innerHTML = promptList.filter((p) => p.id !== "p0").map((p) => `<option value="${p.id}">${p.id.toUpperCase()}: ${esc(p.title)}</option>`).join("");
  for (const id of state.picks) syncPick(id);
  renderTray();
  applyFilter();
  setupDiagrams();
  setupSpy();
  revealHash();
  window.addEventListener("hashchange", revealHash);

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link) {
      const target = targetOf(link.hash);
      if (target && isHidden(target)) clearFilters();
      return;
    }
    const button = e.target.closest("button");
    if (!button) {
      const art = e.target.closest(".art");
      if (art) play(art.closest(".diagram"));
      return;
    }
    const d = button.dataset;
    if (d.pick) togglePick(d.pick);
    else if (d.copyConcept) copy(byId.get(d.copyConcept).bit, button, "the prompt line");
    else if (d.copyPrompt) copy(promptById.get(d.copyPrompt).text, button, "the prompt");
    else if (d.copyFrom) copy(document.getElementById(d.copyFrom).value, button, "the prompt");
    else if (d.link) linkTo(d.link, button);
    else if (d.openTask) openBuilder(d.openTask);
    else if (d.unpick) togglePick(d.unpick, false);
    else if (d.try) setQuery(d.try);
    else if (d.ev) setEv(d.ev);
    else if ("replay" in d) play(button.closest(".diagram"));
    else if ("clear" in d) {
      clearFilters();
      showResults();
      search.focus({ preventScroll: true });
    }
  });

  search.addEventListener("input", () => {
    filter.q = search.value;
    applyFilter();
    showResults();
  });
  search.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    if (search.value) {
      search.value = "";
      filter.q = "";
      applyFilter();
    } else {
      search.blur();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || dialog.open) return;
    const el = document.activeElement;
    if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return;
    e.preventDefault();
    search.focus();
    search.select();
  });
  $("#only-demo").addEventListener("change", (e) => {
    filter.demo = e.target.checked;
    applyFilter();
  });

  $("#deal").addEventListener("click", deal);
  $("#deal-build").addEventListener("click", buildHand);
  $("#tray-open").addEventListener("click", () => openBuilder());
  $("#tray-clear").addEventListener("click", clearPicks);
  $("#toc-build").addEventListener("click", () => openBuilder());
  $("#b-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  $("#b-task").addEventListener("change", (e) => {
    state.task = e.target.value;
    save();
    renderBuilder();
  });
  $("#b-suggest").addEventListener("click", () => {
    for (const id of taskOf().uses) if (byId.has(id)) state.picks.add(id);
    for (const id of taskOf().uses) syncPick(id);
    renderTray();
    save();
    renderBuilder();
    if ($("#b-suggest").hidden) ($$("#b-picked button").pop() || $("#b-task")).focus();
  });
  $("#b-slots").addEventListener("input", (e) => {
    const name = e.target.dataset.slot;
    if (!name) return;
    state.slots[name] = e.target.value;
    save();
    updateOutput();
  });
})();
