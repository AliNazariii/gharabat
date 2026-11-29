import { esc, icon, normalize } from "./ui.js";

const views = {
  graph: ["نقشهٔ قرابت", "paths"],
  life: ["زندگی یک بیت", "layers"],
  unfold: ["بیت بازشونده", "feather"],
  cases: ["پروندهٔ اختلاف", "evidence"],
  path: ["بین دو بیت", "bridge"],
};
const typeNames = {verse: "بیت", topic: "مبحث کتاب", reference: "ارجاع پیوست", phrase: "عبارت"};
const cache = new WeakMap();
const pageSize = 8;

const route = (view, values = {}) => {
  const p = new URLSearchParams();
  if (view !== "graph") p.set("view", view);
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && value !== "") p.set(key, value);
  }
  return "#/discover" + (p.size ? "?" + p : "");
};
const nodeRoute = (id) => route("graph", {node: id});
const libRoute = (id, line) => "#/library?" + new URLSearchParams(
  line ? {topic: id, line: String(line)} : {topic: id});
const num = (n) => Number(n).toLocaleString("fa-IR");
const fold = (s) => normalize(s).replace(/[آأإ]/gu, "ا").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const words = (s) => fold(s).split(/\s+/u).filter(Boolean);
const selected = (active) => active ? ' aria-current="true"' : "";
const empty = (text) => '<p class="dc-empty">' + esc(text) + "</p>";
const heading = (name, text) => '<div class="dc-view-head"><h2>' + esc(name) + '</h2><p>' + esc(text) + "</p></div>";
const other = (edge, id) => edge.from === id ? edge.to : edge.from;

function index(data) {
  if (cache.has(data)) return cache.get(data);
  const nodes = new Map(data.nodes.map(n => [n.id, n]));
  const adj = new Map();
  for (const [i, edge] of data.edges.entries()) {
    for (const id of new Set([edge.from, edge.to])) {
      if (!adj.has(id)) adj.set(id, []);
      adj.get(id).push(i);
    }
  }
  const life = new Map(data.lives.map(v => [v.id, v]));
  const forNode = n => ({id: n.id, title: n.label, meta: [typeNames[n.type], n.poet].filter(Boolean).join(" · "),
    terms: fold([n.label, n.a, n.b, n.poet].filter(Boolean).join(" ")), node: n});
  const all = data.nodes.map(forNode);
  const byEntry = new Map(all.map(e => [e.id, e]));
  const records = (items, fields) => items.map(item => ({id: item.id, title: item.title, meta: "",
    terms: fold(fields(item).filter(Boolean).join(" "))}));
  const idx = {nodes, adj, life, all, byEntry, verses: all.filter(e => e.node.type === "verse"),
    lifeEntries: data.lives.map(l => byEntry.get(l.id)).filter(Boolean),
    unfoldEntries: records(data.unfold, r => [r.title, r.prompt, ...r.states.map(s => s.text)]),
    caseEntries: records(data.cases, r => [r.title, r.prompt, r.number, ...r.options])};
  const variantIds = new Set(data.unfold.filter(x => x.states.some(s => s.focus)).map(x => x.id));
  idx.variants = idx.unfoldEntries.filter(x => variantIds.has(x.id));
  idx.notes = idx.unfoldEntries.filter(x => !variantIds.has(x.id));
  cache.set(data, idx);
  return idx;
}

function matches(entries, query) {
  const terms = words(query);
  if (!terms.length) return entries;
  return entries.filter(e => terms.every(term => e.terms.includes(term)));
}
function source(ctx, topicId, line, label) {
  if (!topicId || !ctx.topicIndex.has(topicId)) return "";
  const title = ctx.topicIndex.get(topicId).t.title;
  return '<a class="dc-source" href="' + esc(libRoute(topicId, line)) + '">' +
    icon("book") + '<span>' + esc(label || title) + '</span>' + icon("arrow") + '</a>';
}
const quote = (text) => text ? '<blockquote class="dc-quote">' + esc(text) + '</blockquote>' : "";
function verse(n) {
  return n.a && n.b ? '<span>' + esc(n.a) + '</span><span>' + esc(n.b) + '</span>' : esc(n.label);
}
function link(label, href, cls = "dc-link") {
  return '<a class="' + cls + '" href="' + esc(href) + '">' + esc(label) + " " + icon("arrow") + "</a>";
}

// Each picker searches the entire relevant collection; only the current result page enters the DOM.
function picker(title, mode, count, initial = "", expanded = false) {
  return '<details class="dc-picker" data-picker="' + mode + '"' + (expanded ? ' open' : '') +
    '><summary>' + icon("search") + '<span>' + esc(title) + '</span><small>' + num(count) +
    ' مورد</small></summary><div class="dc-picker-body"><label>عبارت جست‌وجو<input type="search" ' +
    'autocomplete="off" maxlength="240" data-find value="' + esc(initial) + '"></label>' +
    '<div data-found></div></div></details>';
}
function pagination(page, pages, href) {
  if (pages <= 1) return "";
  return '<nav class="dc-pages" aria-label="صفحه‌های پیوند">' +
    (page > 0 ? link("قبلی", href(page - 1), "dc-small") : "<span></span>") +
    '<span>دستهٔ ' + num(page + 1) + " از " + num(pages) + "</span>" +
    (page + 1 < pages ? link("بعدی", href(page + 1), "dc-small") : "<span></span>") + '</nav>';
}

function evidence(ctx, idx, edge, focusId) {
  if (!edge) return "";
  const target = idx.nodes.get(other(edge, focusId));
  return '<div class="dc-proof"><div class="dc-proof-head"><span class="dc-kicker">شاهد پیوند در کتاب</span>' +
    '<strong>' + esc(edge.label) + '</strong></div>' + quote(edge.quote) + '<div class="dc-actions">' +
    source(ctx, edge.topicId, edge.line) + (target ? link("ادامه از این گره", nodeRoute(target.id)) : "") + '</div></div>';
}
const edgeRank = {affinity: 0, contrast: 0, appendix: 1, occurrence: 2};
function graphRows(ctx, idx, n) {
  return [...(idx.adj.get(n.id) || [])].filter(i => idx.nodes.has(other(ctx.discover.edges[i], n.id)))
    .sort((a, b) => (edgeRank[ctx.discover.edges[a].kind] ?? 3) - (edgeRank[ctx.discover.edges[b].kind] ?? 3));
}
function graph(ctx, idx) {
  const d = ctx.discover, p = ctx.params, q = p.get("q") || "";
  const id = p.get("verse") || p.get("node");
  let n = id ? idx.nodes.get(id) : null;
  if (!n && q) {
    const found = matches(idx.verses, q);
    n = (found.find(row => row.node.topicId === p.get("from")) || found[0])?.node;
  }
  if (!n && !id && !q) {
    const start = d.featured.find(id => idx.adj.get(id)?.some(i => ["affinity", "contrast"].includes(d.edges[i].kind)));
    n = idx.nodes.get(start || d.featured[0]) || d.nodes[0];
  }
  const intro = heading("نقشهٔ قرابت", "یک گره را دنبال کن یا روی خطِ پیوند بزن تا شاهدش را در کتاب بخوانی.");
  const find = picker("پیدا کردن بیت، عبارت یا مبحث", "graph", idx.all.length, q, !n);
  if (!n) return intro + find + empty("گره‌ای برای این عبارت پیدا نشد.") + source(ctx, p.get("from"), null, "باز کردن متن اصلی در کتابخانه");
  const rows = graphRows(ctx, idx, n), pages = Math.ceil(rows.length / 4);
  const page = Math.min(Math.max(parseInt(p.get("page"), 10) || 0, 0), Math.max(0, pages - 1));
  const slice = rows.slice(page * 4, page * 4 + 4);
  const mapRows = slice.map((edgeId, i) => {
    const e = d.edges[edgeId], dest = idx.nodes.get(other(e, n.id));
    const y = 100 * (i + 0.5) / slice.length;
    return {edgeId, e, dest, y};
  });
  const lines = mapRows.map(({y, edgeId}, j) => {
    const curve = "M 77 50 C 63 50, 66 " + y + ", 48 " + y + " H 24";
    return '<g data-wire="' + edgeId + '" class="' + (j === 0 ? "dc-lit" : "") + '"><path d="' +
      curve + '" vector-effect="non-scaling-stroke"/><path class="dc-hit" d="' + curve +
      '" vector-effect="non-scaling-stroke"/></g>';
  }).join("");
  const proofButton = (id, e, dest, i) => '<button type="button" aria-controls="dc-current-proof" data-edge="' + id + '" aria-pressed="' + (i === 0) +
    '" aria-label="' + esc("شاهد «" + e.label + "» برای " + dest.label) + '">' + esc(e.label) + '</button>';
  const neighbors = mapRows.map(({edgeId, e, dest}, i) =>
    '<div class="dc-branch dc-branch-' + (i + 1) + '"><div class="dc-edge">' + proofButton(edgeId, e, dest, i) +
    '</div><a class="dc-neighbor" href="' + esc(nodeRoute(dest.id)) + '"><small>' + esc(typeNames[dest.type]) +
    '</small><span>' + esc(dest.label) + '</span></a></div>').join("");
  const graphLinks = (idx.life.has(n.id) ? link("زندگی این بیت", route("life", {verse: n.id})) : "") +
    (n.type === "verse" ? link("پیدا کردن مسیر از این بیت", route("path", {a: n.id})) : "");
  const featured = d.featured.filter(id => id !== n.id && idx.nodes.has(id)).slice(0, 3);
  const hub = '<div class="dc-hub"><small>' + esc(typeNames[n.type]) + '</small><strong>' + verse(n) +
    '</strong>' + (n.poet ? '<span class="dc-poet">' + esc(n.poet) + '</span>' : '') + '</div>';
  return intro + find + '<section class="dc-sheet" data-graph="' + esc(n.id) + '"><header class="dc-sheet-top">' +
    '<h3>پیوندهای این گره</h3><span>' + num(rows.length) + ' پیوند</span></header>' +
    (rows.length ? '<div class="dc-map dc-map-' + slice.length + '"><svg class="dc-wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + lines +
    '</svg>' + hub + neighbors + '</div>' : '<div class="dc-isolated">' + hub + empty("پیوند دیگری برای این گره در دسترس نیست.") + '</div>') +
    pagination(page, pages, pn => route("graph", {node: n.id, page: pn})) +
    '<div id="dc-current-proof" data-proof aria-live="polite">' + evidence(ctx, idx, d.edges[slice[0]], n.id) + '</div>' +
    (graphLinks ? '<div class="dc-related">' + graphLinks + '</div>' : '') + '</section>' +
    (featured.length ? '<div class="dc-featured"><h3>نقطه‌های شروع دیگر</h3>' + featured.map(id => link(idx.nodes.get(id).label, nodeRoute(id), "dc-chip")).join("") + '</div>' : '');
}

function occurrenceText(ctx, occurrence) {
  if (occurrence.context) {
    const context = Array.isArray(occurrence.context) ? occurrence.context.join("\n") : occurrence.context;
    if (typeof context === "string") return '<blockquote class="dc-quote dc-context"><strong>' +
      esc(occurrence.quote) + '</strong><span>' + esc(context) + '</span></blockquote>';
  }
  const lines = ctx.topicIndex.get(occurrence.topicId)?.t.text?.split("\n");
  const at = occurrence.line - 1;
  if (!lines?.[at] || !occurrence.line) return quote(occurrence.quote);
  const context = (start, direction) => {
    const found = [];
    for (let i = start; i >= 0 && i < lines.length && found.length < 2; i += direction) {
      const line = lines[i].trim();
      if (line) found.push(line);
    }
    return direction < 0 ? found.reverse().join("\n") : found.join("\n");
  };
  const before = context(at - 1, -1), after = context(at + 1, 1);
  return '<blockquote class="dc-quote dc-context">' + (before ? '<span>' + esc(before) + '</span>' : '') +
    '<strong>' + esc(occurrence.quote || lines[at]) + '</strong>' +
    (after ? '<span>' + esc(after) + '</span>' : '') + '</blockquote>';
}
function life(ctx, idx) {
  const p = ctx.params;
  const id = p.get("verse") || idx.lifeEntries[0]?.id, life = idx.life.get(id), n = idx.nodes.get(id);
  const top = heading("زندگی یک بیت", "یک بیت را در جاهای مختلف کتاب ببین و بخوان که نویسنده هر بار چگونه از آن استفاده کرده است.") +
    picker("انتخاب بیت تکرارشده", "life", idx.lifeEntries.length);
  if (!life || !n) return top + empty("برای این بیت کاربرد تکرارشده‌ای ثبت نشده است.");
  return top + '<article class="dc-sheet"><div class="dc-poem"><span class="dc-kicker">' +
    num(life.occurrences.length) + ' جای کتاب</span><h3>' + verse(n) + '</h3>' +
    (n.poet ? '<p>' + esc(n.poet) + '</p>' : '') + '</div><ol class="dc-timeline">' +
    life.occurrences.map((o, i) => '<li><span class="dc-dot" aria-hidden="true">' + num(i + 1) +
      '</span><div><span class="dc-kicker">' + esc(o.role) + '</span><h4>' +
      esc(ctx.topicIndex.get(o.topicId)?.t.title || o.topicId) + '</h4>' +
      (o.poet ? '<p class="dc-poet">نام شاعر در این بخش: ' + esc(o.poet) + '</p>' : '') +
      '<details' + (i === 0 ? ' open' : '') + '><summary>بیت در متن این بخش</summary>' +
      occurrenceText(ctx, o) + source(ctx, o.topicId, o.line) + '</details></div></li>').join("") +
    '</ol><div class="dc-related">' + link("این بیت روی نقشه", nodeRoute(n.id)) + '</div></article>';
}

function marked(text, focus) {
  if (!focus || typeof focus !== "string") return esc(text);
  const offset = text.indexOf(focus);
  return offset < 0 ? esc(text) : esc(text.slice(0, offset)) + '<button type="button" class="dc-word" data-cycle title="رفتن به خوانش بعدی">' + esc(focus) + "</button>" + esc(text.slice(offset + focus.length));
}
function unfoldState(item, i) {
  const state = item.states[i];
  return state ? '<span class="dc-kicker">' + esc(state.label) + '</span><p class="dc-reading">' +
    marked(state.text, state.focus) + '</p>' : "";
}
function unfold(ctx, idx) {
  const items = ctx.discover.unfold;
  const explicit = items.find(x => x.id === ctx.params.get("id"));
  const variants = explicit ? explicit.states.some(s => s.focus) :
    ctx.params.get("set") !== "notes" && idx.variants.length > 0;
  const key = variants ? "variants" : "notes";
  const list = idx[key];
  const item = ctx.params.has("id") ? explicit : items.find(x => x.id === list[0]?.id);
  const filters = idx.variants.length && idx.notes.length ?
    '<div class="dc-filters"><a href="' + esc(route("unfold")) + '"' + selected(variants) +
    '>خوانش‌های متفاوت · ' + num(idx.variants.length) + '</a><a href="' + esc(route("unfold", {set: "notes"})) +
    '"' + selected(!variants) + '>بیت و شرح نویسنده · ' + num(idx.notes.length) + '</a></div>' : "";
  const top = heading("بیت بازشونده", variants ?
    "روی عبارتِ نشان‌دار بزن تا خوانش عوض شود. بعد ببین نویسنده کدام خوانش را برمی‌گزیند و چرا." :
    "بیت را بخوان، سپس شرحش را از زبان نویسنده باز کن.") + filters +
    picker("انتخاب نمونهٔ بیت‌خوانی", key, list.length);
  if (!item) return top + empty("نمونه‌ای با این نشانی پیدا نشد.");
  return top + '<article class="dc-sheet dc-study" data-unfold="' + esc(item.id) + '"><div class="dc-study-intro"><h3>' +
    esc(item.title) + '</h3>' + (variants ? quote(item.prompt) : "") + '</div><div class="dc-reading-room">' +
    '<div class="dc-switch" role="group" aria-label="انتخاب خوانش">' +
    item.states.map((s, i) => '<button type="button" data-state="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(s.label) + '</button>').join("") +
    '</div><div data-reading aria-live="polite">' + unfoldState(item, 0) + '</div></div>' +
    (item.explanation ? '<details class="dc-reveal"><summary>توضیح نویسنده</summary>' + quote(item.explanation) + '</details>' : '') +
    '<div class="dc-related">' + source(ctx, item.topicId, item.line) + '</div></article>';
}

function cases(ctx, idx) {
  const items = ctx.discover.cases, item = ctx.params.has("id") ? items.find(x => x.id === ctx.params.get("id")) : items[0];
  const top = heading("پروندهٔ اختلاف", "اول عبارت‌ها را بخوان و تفاوتشان را پیدا کن. سپس استدلال کتاب را باز کن.") +
    picker("انتخاب پرونده", "cases", idx.caseEntries.length);
  if (!item) return top + empty("پرونده‌ای با این نشانی پیدا نشد.");
  return top + '<article class="dc-sheet dc-study"><div class="dc-study-intro"><h3>' + esc(item.title) +
    '</h3>' + quote(item.prompt) + '</div>' + (item.options.length ?
    '<details class="dc-reveal" open><summary>عبارت‌های مورد مقایسه</summary><ol class="dc-options">' +
      item.options.map((v, i) => '<li><span>' + num(i + 1) + '</span><p>' + esc(v) + '</p></li>').join("") +
      '</ol></details>' : '') + '<details class="dc-reveal"><summary>استدلال کتاب را بخوان</summary>' +
    quote(item.analysis) + source(ctx, item.answerTopicId, item.answerLine, "مشاهدهٔ تحلیل در کتابخانه") +
    '</details><div class="dc-related">' + source(ctx, item.questionTopicId, item.line, "مشاهدهٔ پرسش در کتابخانه") + '</div></article>';
}

// Breadth-first traversal over actual edges, marking once per node, returns a shortest path.
function shortest(data, idx, start, end, onlyComparison) {
  if (start === end) return [];
  const queue = [start], previous = new Map([[start, null]]);
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    for (const ei of idx.adj.get(id) || []) {
      const e = data.edges[ei];
      if (onlyComparison && !["affinity", "contrast"].includes(e.kind)) continue;
      const next = other(e, id);
      if (!idx.nodes.has(next) || previous.has(next)) continue;
      previous.set(next, {id, ei});
      if (next === end) {
        const steps = [];
        for (let cur = end; cur !== start;) {
          const {id: parent, ei: edge} = previous.get(cur);
          steps.push({id: cur, edge}); cur = parent;
        }
        return steps.reverse();
      }
      queue.push(next);
    }
  }
  return null;
}
function path(ctx, idx) {
  const p = ctx.params, d = ctx.discover;
  const first = idx.nodes.get(p.get("a")), last = idx.nodes.get(p.get("b"));
  const a = first?.type === "verse" ? first : null, b = last?.type === "verse" ? last : null;
  const onlyComparison = p.get("links") === "meaning";
  const values = {a: a?.id, b: b?.id};
  const card = (n, key, title) => '<div class="dc-endpoint"><span class="dc-kicker">' + title +
    '</span>' + (n ? '<p>' + verse(n) + '</p>' : '<p class="dc-undecided">بیت را انتخاب کن</p>') +
    picker((n ? "تغییر " : "انتخاب ") + title, key, idx.verses.length) + '</div>';
  let output = "";
  if (a && b) {
    const steps = shortest(d, idx, a.id, b.id, onlyComparison);
    if (steps === null) output = empty("با این نوع پیوند، مسیری میان این دو بیت در داده‌های کتاب پیدا نشد.");
    else if (!steps.length) output = empty("هر دو سر مسیر یک بیت است. برای دیدن پیوندها یک بیت دیگر انتخاب کن.");
    else output = '<div class="dc-path-result"><h3>' + num(steps.length) + ' پیوند میان این دو بیت</h3>' +
      '<ol class="dc-route-list"><li>' + link(a.label, nodeRoute(a.id), "dc-node-link") + '</li>' +
      steps.map(({id, edge}) => {
        const e = d.edges[edge];
        return '<li><details class="dc-step"><summary>' + esc(e.label) + '</summary>' +
          quote(e.quote) + source(ctx, e.topicId, e.line) + '</details>' +
          link(idx.nodes.get(id).label, nodeRoute(id), "dc-node-link") + '</li>';
      }).join("") + '</ol></div>';
  }
  const demo = !a && !b ? samplePair(d, idx) : null;
  return heading("بین دو بیت", "دو بیت انتخاب کن و پیوندهای ثبت‌شده در کتاب را گام‌به‌گام دنبال کن.") +
    '<div class="dc-endpoints">' + card(a, "a", "بیت آغاز") + card(b, "b", "بیت پایان") +
    '</div><div class="dc-filters"><strong>نوع پیوند</strong>' +
    '<a href="' + esc(route("path", values)) + '"' + selected(!onlyComparison) + '>همهٔ پیوندها</a>' +
    '<a href="' + esc(route("path", {...values, links:"meaning"})) + '"' + selected(onlyComparison) +
    '>فقط مقایسه‌های معنایی</a></div>' + output + (demo ? '<div class="dc-related">' +
      link("دیدن یک مسیر از کتاب", route("path", {a: demo[0], b: demo[1], links: onlyComparison ? "meaning" : undefined})) + '</div>' : '');
}
function samplePair(d, idx) {
  const direct = d.edges.find(e => ["affinity", "contrast"].includes(e.kind) &&
    idx.nodes.get(e.from)?.type === "verse" && idx.nodes.get(e.to)?.type === "verse");
  if (direct) return [direct.from, direct.to];
  for (const n of idx.verses) {
    for (const eid of idx.adj.get(n.id) || []) {
      const mid = other(d.edges[eid], n.id);
      const second = (idx.adj.get(mid) || []).map(i => other(d.edges[i], mid)).find(id => id !== n.id && idx.nodes.get(id)?.type === "verse");
      if (second) return [n.id, second];
    }
  }
  return null;
}
const renderers = {graph, life, unfold, cases, path};
function current(ctx) {
  const view = ctx.params.get("view");
  return Object.hasOwn(views, view) ? view : "graph";
}
export function discoverView(ctx) {
  const view = current(ctx), idx = index(ctx.discover);
  return '<div class="dc" dir="rtl"><div class="crumb"><a href="#/">خانه</a> / کشف</div><h1>کشف</h1>' +
    '<nav class="dc-tabs" aria-label="بخش‌های کشف">' +
    Object.entries(views).map(([id, [label, glyph]]) => '<a href="' + esc(route(id)) + '"' +
      selected(id === view) + '>' + icon(glyph) + esc(label) + '</a>').join("") +
    '</nav>' + renderers[view](ctx, idx) + '</div>';
}

function pickerEntries(idx, key) {
  return {graph: idx.all, life: idx.lifeEntries, variants: idx.variants, notes: idx.notes,
    cases: idx.caseEntries, a: idx.verses, b: idx.verses}[key] || [];
}
function pickerRoute(ctx, key, id) {
  if (key === "graph") return nodeRoute(id);
  if (key === "variants" || key === "notes") return route("unfold", {id});
  if (key === "a" || key === "b") return route("path", {a: ctx.params.get("a"), b: ctx.params.get("b"),
    links: ctx.params.get("links"), [key]: id});
  return route(key, key === "life" ? {verse: id} : {id});
}
function paintPicker(ctx, idx, details, requestedPage = 0) {
  const key = details.dataset.picker;
  const found = matches(pickerEntries(idx, key), details.querySelector("[data-find]").value);
  const page = Math.max(0, Math.min(requestedPage, Math.ceil(found.length / pageSize) - 1));
  details.dataset.page = page;
  const offset = page * pageSize;
  details.querySelector("[data-found]").innerHTML = '<span class="dc-count" role="status">' + num(found.length) + ' نتیجه</span>' +
    (found.length ? '<ul class="dc-results">' + found.slice(offset, offset + pageSize).map(row => '<li><a href="' +
      esc(pickerRoute(ctx, key, row.id)) + '"><span>' + esc(row.title) + '</span>' +
      (row.meta ? '<small>' + esc(row.meta) + '</small>' : '') + '</a></li>').join("") + '</ul>' :
      empty("موردی با این عبارت پیدا نشد.")) +
    (found.length > pageSize ? '<div class="dc-pages"><button type="button" data-find-page="-1"' +
      (page === 0 ? ' disabled' : '') + '>قبلی</button><span>' + num(offset + 1) + ' تا ' + num(Math.min(offset + pageSize, found.length)) +
      '</span><button type="button" data-find-page="1"' + (offset + pageSize >= found.length ? ' disabled' : '') + '>بعدی</button></div>' : '');
}
export function bindDiscover(ctx, root) {
  const base = root.querySelector(".dc");
  if (!base) return;
  const idx = index(ctx.discover);
  for (const el of base.querySelectorAll("[data-picker]")) {
    el.addEventListener("toggle", () => { if (el.open && !el.hasAttribute("data-page")) paintPicker(ctx, idx, el); });
    if (el.open) paintPicker(ctx, idx, el);
  }
  base.addEventListener("input", ev => {
    if (ev.target.matches("[data-find]")) paintPicker(ctx, idx, ev.target.closest("[data-picker]"));
  });
  base.addEventListener("click", ev => {
    const wire = ev.target.closest("[data-wire]");
    if (wire) {
      base.querySelector('[data-edge="' + Number(wire.dataset.wire) + '"]')?.click();
      return;
    }
    const button = ev.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-find-page")) {
      const pick = button.closest("[data-picker]");
      paintPicker(ctx, idx, pick, Number(pick.dataset.page) + Number(button.dataset.findPage));
      pick.querySelector(".dc-results a")?.focus();
    } else if (button.hasAttribute("data-edge")) {
      const graph = button.closest("[data-graph]");
      for (const el of graph.querySelectorAll("[data-edge]")) el.setAttribute("aria-pressed", String(el === button));
      for (const line of graph.querySelectorAll("[data-wire]")) line.classList.toggle("dc-lit", line.dataset.wire === button.dataset.edge);
      const proof = graph.querySelector("[data-proof]");
      proof.innerHTML = evidence(ctx, idx, ctx.discover.edges[button.dataset.edge], graph.dataset.graph);
      if (proof.getBoundingClientRect().top > window.innerHeight - 70) proof.scrollIntoView({block: "nearest"});
    } else if (button.hasAttribute("data-cycle")) {
      const room = button.closest("[data-unfold]");
      const states = [...room.querySelectorAll("[data-state]")];
      const selected = states.findIndex(el => el.getAttribute("aria-pressed") === "true");
      states[(selected + 1) % states.length]?.click();
      room.querySelector("[data-cycle]")?.focus({preventScroll: true});
    } else if (button.hasAttribute("data-state")) {
      const room = button.closest("[data-unfold]");
      const item = ctx.discover.unfold.find(x => x.id === room.dataset.unfold);
      for (const el of room.querySelectorAll("[data-state]")) el.setAttribute("aria-pressed", String(el === button));
      room.querySelector("[data-reading]").innerHTML = unfoldState(item, Number(button.dataset.state));
    }
  });
}
