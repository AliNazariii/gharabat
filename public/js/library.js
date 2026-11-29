import { esc, fa, normalize, icon, bookMarkup } from "./ui.js";
const numbered = /^(?:love|mystic|didactic)-\d{2}$/;
const conceptSections = ["love", "mystic", "didactic"];
const pattern = (section, topic) =>
  "#/library?section=" +
  encodeURIComponent(section) +
  (topic ? "&topic=" + encodeURIComponent(topic) : "");
const topicLink = (s, t) =>
  `<a class="topic-row" href="${pattern(s.id, t.id)}"><span>${esc(t.title)}</span>${icon("arrow")}</a>`;
const cleanTitle = (t) =>
  t.replace(/^(بخش [۱۲۳۴۵۶۷۸۹۰\d]+|درآمد فصل (اول|دوم))\s*[:：]\s*/, "");
// The contents and opening poems use intentional lineation in this edition.
const lineatedTopics = new Set([
  "contents-pages",
  "front-part-1",
  "front-part-3",
  "front-part-5",
]);
const verseSeparator = /\s[/|]\s/u;
const itemStart = /^(?:[۰-۹٠-٩0-9]+(?:\s*[.)،:-]|\s+)|[-*•]\s+)/u;

function formatTopic(text, topicId, activeLine) {
  const lines = text.split("\n"),
    blocks = [];
  let para = [],
    rows = [];
  function marked(entry) {
    const value = bookMarkup(entry.text).replace(/ {2,}(?=[۱-۴]\))/gu, "<br>");
    return entry.n === activeLine ? '<mark id="reader-location">' + value + '</mark>' : value;
  }
  function flushText() {
    if (!para.length) return;
    const keepLines = lineatedTopics.has(topicId);
    let html = marked(para[0]);
    for (let i = 1; i < para.length; i++) {
      const previous = para[i - 1].text,
        current = para[i].text;
      const newLine =
        keepLines ||
        itemStart.test(current) ||
        verseSeparator.test(current) ||
        verseSeparator.test(previous) ||
        previous.endsWith(":");
      html += (newLine ? "<br>" : " ") + marked(para[i]);
    }
    blocks.push(
      '<p class="' +
        (keepLines ? "reader-lines" : "reader-prose") +
        '">' +
        html +
        "</p>",
    );
    para = [];
  }
  function flushTable() {
    if (!rows.length) return;
    const cells = (row) =>
      row.text
        .slice(1, -1)
        .split("|")
        .map((v) => v.trim());
    const [first, ...rest] = rows;
    const body = rest
      .filter((r) => !cells(r).every((v) => /^:?-+:?$/.test(v)))
      .map(
        (r) =>
          (r.n === activeLine ? '<tr id="reader-location">' : "<tr>") +
          cells(r)
            .map((c) => "<td>" + esc(c) + "</td>")
            .join("") +
          "</tr>",
      )
      .join("");
    blocks.push(
      '<div class="table-scroll"><table><thead>' +
        (first.n === activeLine ? '<tr id="reader-location">' : "<tr>") +
        cells(first)
          .map((c) => "<th>" + esc(c) + "</th>")
          .join("") +
        "</tr></thead><tbody>" +
        body +
        "</tbody></table></div>",
    );
    rows = [];
  }
  for (const [index, raw] of lines.entries()) {
    const line = raw.trim();
    const entry = { text: line, n: index + 1 };
    if (line.startsWith("|") && line.endsWith("|")) {
      flushText();
      rows.push(entry);
      continue;
    }
    flushTable();
    if (!line) {
      flushText();
      continue;
    }
    if (/^#{1,5}\s/.test(line)) {
      flushText();
      blocks.push("<h3>" + marked({ ...entry, text: line.replace(/^#{1,5}\s+/, "") }) + "</h3>");
      continue;
    }
    para.push(entry);
  }
  flushText();
  flushTable();
  return blocks.join("");
}
function appendixList(ctx, grade, lesson) {
  const rows = (ctx.book.references ?? []).filter((r) => r.grade === grade);
  const lessons = [...new Set(rows.map((r) => r.lesson))];
  const chosen = lessons.includes(lesson) ? lesson : lessons[0];
  const relevant = rows.filter((r) => r.lesson === chosen);
  const records = relevant
    .map(
      (r) =>
        `<div class="lookup-row"><strong>${r.number ? "بیت " + fa(r.number) : "در این درس"}</strong><div>${
          r.topicIds
            .map((id) => {
              const pair = ctx.topicIndex.get(id);
              return pair
                ? `<a class="chip" href="${pattern(pair.s.id, id)}">${esc(cleanTitle(pair.t.title))}</a>`
                : "";
            })
            .join("") || "در جدول کتاب مفهومی درج نشده است."
        }</div></div>`,
    )
    .join("");
  return `<div class="panel lookup"><h2>از شعر یک درس به مفهوم آن</h2><div class="field-pair"><label>پایه<select id="lookup-grade">${[10, 11, 12].map((n) => `<option value="${n}" ${n === grade ? "selected" : ""}>فارسی ${fa(n)}</option>`).join("")}</select></label><label>درس<select id="lookup-lesson">${lessons.map((l) => `<option ${l === chosen ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label></div><div>${records}</div></div>`;
}
function sectionTitle(ctx, s) {
  return s ? cleanTitle(s.title) : "فهرست کتاب";
}
export function libraryView(ctx) {
  const { book, params } = ctx;
  const found = ctx.topicIndex.get(params.get("topic"));
  const s =
    found?.s || book.sections.find((item) => item.id === params.get("section"));
  const t = found?.t;
  const side = book.sections
    .map(
      (item) =>
        `<a href="${pattern(item.id)}" ${s?.id === item.id ? 'aria-current="page"' : ""}>${esc(cleanTitle(item.title))}</a>`,
    )
    .join("");
  let inner = "";
  if (t) {
    const idx = s.topics.indexOf(t),
      prev = s.topics[idx - 1],
      next = s.topics[idx + 1];
    const group = t.id.match(/^(words|sentences|keywords|love|mystic|didactic)-practice(?:-answers)?$/)?.[1] ||
      t.id.match(/^(?:answers|questions)-(pack-\d+)$/)?.[1];
    const related =
      s.id === "questions" || s.id === "answers"
        ? `<a class="button secondary" href="#/library?topic=${t.id.replace(s.id, s.id === "questions" ? "answers" : "questions")}">${s.id === "questions" ? "پاسخ همین بسته" : "پرسش‌های همین بسته"} ${icon("arrow")}</a>`
        : "";
    inner = `<div class="reader-title"><a class="back-link" href="${pattern(s.id)}">${esc(sectionTitle(ctx, s))}</a><h1>${esc(t.title)}</h1><div class="reader-related">${related}${group ? `<a class="button secondary" href="#/game?group=${esc(group)}">این مجموعه در بازی</a>` : ""}${numbered.test(t.id) ? `<a class="text-link" href="#/discover?node=${esc(t.id)}">این مبحث روی نقشه ${icon("arrow")}</a>` : ""}</div></div>
    <article class="panel reader-text">${formatTopic(t.text, t.id, Number(params.get("line")))}</article>
    <div class="reader-steps">${prev ? `<a href="${pattern(s.id, prev.id)}">مبحث قبلی<br><b>${esc(prev.title)}</b></a>` : ""}${next ? `<a href="${pattern(s.id, next.id)}">مبحث بعدی<br><b>${esc(next.title)}</b></a>` : ""}</div>`;
  } else if (s) {
    inner = `<div class="reader-title"><div class="eyebrow">${esc(s.group)}</div><h1>${esc(sectionTitle(ctx, s))}</h1></div>
      ${s.id === "appendix" ? appendixList(ctx, [10, 11, 12].includes(Number(params.get("grade"))) ? Number(params.get("grade")) : 10, params.get("lesson")) : ""}
      <div class="panel"><h2>مبحث‌ها</h2>${s.topics.map((t) => topicLink(s, t)).join("")}</div>`;
  } else {
    inner = `<div class="reader-title"><div class="eyebrow">کتابخانهٔ قرابت</div><h1>فهرست کتاب</h1></div>
    <div class="panel"><label class="field-label" for="topic-search">پیدا کردن مبحث</label><input id="topic-search" type="search" maxlength="120" placeholder="مثلاً ناپایداری دنیا" autocomplete="off"><div id="topic-results" aria-live="polite"></div></div>
    <h2 class="library-sub">مفهوم‌های شعر</h2><div class="shelf-grid">${conceptSections
      .map((id, i) => {
        const sec = book.sections.find((s) => s.id === id);
        if (!sec) return "";
        return `<a class="shelf" href="${pattern(id)}"><span class="tile-icon">${icon(["feather", "sun", "book"][i])}</span><b>${esc(cleanTitle(sec.title))}</b><small>${fa(sec.topics.filter((t) => numbered.test(t.id)).length)} مفهوم ${icon("arrow")}</small></a>`;
      })
      .join("")}</div>
    <div class="panel"><h2>بخش‌های کتاب</h2>${book.sections.map((item) => `<a class="topic-row" href="${pattern(item.id)}"><span>${esc(item.title)}</span>${icon("arrow")}</a>`).join("")}</div>`;
  }
  return `<div class="crumb"><a href="#/">پیشخوان</a> / <a href="#/library">کتابخانه</a></div><div class="library-layout"><aside class="sidenav"><details open><summary>بخش‌های کتاب</summary>${side}</details></aside><div class="library-content">${inner}</div></div>`;
}
export function bindLibrary(ctx, root) {
  const side = root.querySelector(".sidenav details");
  if (side && matchMedia("(max-width:640px)").matches) side.open = false;
  const location = root.querySelector("#reader-location");
  location?.scrollIntoView({ block: "center" });
  const input = root.querySelector("#topic-search");
  input?.addEventListener("input", () => {
    const q = normalize(input.value),
      dest = root.querySelector("#topic-results");
    if (!q) {
      dest.innerHTML = "";
      return;
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const matches = [...ctx.topicIndex.values()].filter(({ t, s }) =>
      terms.every((term) => normalize(t.title + " " + s.title).includes(term)),
    );
    dest.innerHTML =
      matches.map(({ s, t }) => topicLink(s, t)).join("") ||
      "<p>مبحثی با این عبارت پیدا نشد.</p>";
  });
  const grade = root.querySelector("#lookup-grade"),
    lesson = root.querySelector("#lookup-lesson");
  grade?.addEventListener("change", () =>
    ctx.go("#/library?section=appendix&grade=" + grade.value),
  );
  lesson?.addEventListener("change", () =>
    ctx.go(
      "#/library?section=appendix&grade=" +
        grade.value +
        "&lesson=" +
        encodeURIComponent(lesson.value),
    ),
  );
}
