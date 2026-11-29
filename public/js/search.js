import { esc, fa, icon, bookMarkup } from "./ui.js";

export function searchForm(text) {
  return String(text ?? "").normalize("NFKC").toLowerCase().replaceAll("__", "")
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[أإٱآ]/g, "ا")
    .replace(/[ةۀ]/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ی")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[\u064b-\u065f\u0670\u200c\u200dـ]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim()
    .replace(/(^| )(ن?می) (?=\p{L})/gu, "$1$2");
}

const indexes = new WeakMap();
function indexBook(book) {
  if (indexes.has(book)) return indexes.get(book);
  const records = [];
  for (const section of book.sections) {
    for (const topic of section.topics) {
      const common = { section, topic };
      records.push({ ...common, title: true, line: 0, raw: topic.title, folded: searchForm(topic.title) });
      let lines = [], start = 1;
      function finish() {
        if (!lines.length) return;
        const raw = lines.join("\n");
        records.push({ ...common, line: start, raw, folded: searchForm(raw) });
        lines = [];
      }
      topic.text.split("\n").forEach((line, i) => {
        if (!line.trim()) return finish();
        if (!lines.length) start = i + 1;
        lines.push(line);
      });
      finish();
    }
  }
  indexes.set(book, records);
  return records;
}

export function searchBook(book, query, sectionId = "") {
  const phrase = searchForm(query);
  if (!phrase) return [];
  const terms = [...new Set(phrase.split(" "))], hits = [];
  for (const row of indexBook(book)) {
    if (sectionId && row.section.id !== sectionId) continue;
    const exact = row.folded.includes(phrase);
    if (!exact && !terms.every((term) => row.folded.includes(term))) continue;
    const score = (row.title ? 4 : 0) + (exact ? 3 : 0) + (row.folded === phrase ? 2 : 0);
    hits.push({ row, score });
  }
  return hits.sort((a, b) => b.score - a.score);
}

function locate(row, query) {
  if (row.title) return { text: "", line: 0 };
  const phrase = searchForm(query), terms = phrase.split(" ");
  const lines = row.raw.split("\n");
  let best = 0, bestScore = -1;
  for (const [i, line] of lines.entries()) {
    const folded = searchForm(line);
    const score = (folded.includes(phrase) ? terms.length + 1 : 0) +
      terms.filter((term) => folded.includes(term)).length;
    if (score > bestScore) { best = i; bestScore = score; }
  }
  const words = lines[best].split(/\s+/);
  const at = words.findIndex((w) => terms.some((term) => searchForm(w).includes(term)));
  const start = Math.max(0, at - 10);
  const excerpt = [start ? "…" : "", words.slice(start, start + 42).join(" "),
    start + 42 < words.length ? "…" : (lines[best + 1] || "").split(/\s+/).slice(0, 15).join(" ")].filter(Boolean).join(" ");
  return { text: excerpt, line: row.line + best };
}

const pageSize = 16;
function route(q, section, page = 1) {
  const p = new URLSearchParams({ q });
  if (section) p.set("section", section);
  if (page > 1) p.set("page", String(page));
  return "#/search?" + p;
}
export function searchView(ctx) {
  const q = (ctx.params.get("q") ?? "").trim(), section = ctx.params.get("section") || "";
  const hits = searchBook(ctx.book, q, section);
  const total = Math.ceil(hits.length / pageSize);
  const page = Math.max(1, Math.min(total, parseInt(ctx.params.get("page"), 10) || 1));
  const results = hits.slice((page - 1) * pageSize, page * pageSize).map(({ row }) => {
    const { text, line } = locate(row, q);
    const link = new URLSearchParams({ topic: row.topic.id });
    if (line) link.set("line", line);
    return `<a class="search-hit" href="#/library?${esc(link)}"><small>${esc(row.section.title)}</small><h2>${esc(row.topic.title)}</h2>${text ? `<p>${bookMarkup(text)}</p>` : ""}<span class="hit-arrow">${icon("arrow")}</span></a>`;
  }).join("");
  return `<div class="reader-title"><h1>جست‌وجو در کتاب</h1></div>
    <form class="panel search-controls" id="book-search" role="search" aria-label="جست‌وجو در متن کتاب">
      <label>عبارت یا بخشی از بیت<input type="search" name="q" value="${esc(q)}" placeholder="مثلاً همه عالم کتاب" required></label>
      <label>بخش کتاب<select name="section"><option value="">همهٔ بخش‌ها</option>${ctx.book.sections.map(s=>`<option value="${esc(s.id)}" ${s.id === section ? "selected" : ""}>${esc(s.title)}</option>`).join("")}</select></label><button class="button">جست‌وجو ${icon("search")}</button>
    </form>${q ? `<section aria-label="نتایج جست‌وجو"><p class="result-count">${hits.length ? `${fa(hits.length)} نتیجه برای «${esc(q)}»` : `برای «${esc(q)}» نتیجه‌ای پیدا نشد.`}</p><div class="search-hits">${results}</div>
    ${total > 1 ? `<nav class="result-pager" aria-label="صفحه‌های نتایج">${page > 1 ? `<a class="button secondary" href="${esc(route(q,section,page-1))}">قبلی</a>` : ""}<span>${fa(page)} از ${fa(total)}</span>${page < total ? `<a class="button secondary" href="${esc(route(q,section,page+1))}">بعدی</a>` : ""}</nav>` : ""}</section>` : ""}`;
}
export function bindSearch(ctx, root) {
  const form = root.querySelector("#book-search");
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const q = form.elements.q.value.trim();
    if (q) ctx.go(route(q, form.elements.section.value));
  });
  if (!ctx.params.has("q")) form.elements.q.focus();
}
