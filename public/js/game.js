import { esc, fa, icon, bookMarkup } from "./ui.js";
import { searchForm } from "./search.js";

const groupNames = { meaning: "قرابت معنایی", reading: "خواندن بیت" };
const mapIndexes = new WeakMap();
const sessionKey = "gharabat.round.v1";
let active;
function currentRound() {
  if (!active) try { active = JSON.parse(sessionStorage.getItem(sessionKey)); } catch {}
  return active;
}
function saveRound(round) {
  active = round;
  try { sessionStorage.setItem(sessionKey, JSON.stringify(round)); } catch {}
}
export function draw(pool, count, random = Math.random) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
const questionUrl = (id) => "#/game?question=" + encodeURIComponent(id);
const roundUrl = (r, step) => "#/game?" + new URLSearchParams({ round: r.id, step: String(step) });
const sourceUrl = (topic, line) => "#/library?" + new URLSearchParams(line ? { topic, line } : { topic });
const gameHead = '<div class="crumb"><a href="#/">پیشخوان</a> / <a href="#/game">بازی</a></div>';
function candidates(game, scope, group) {
  const groups = new Set(game.groups.filter(g => g.scope === scope && (!group || g.id === group)).map(g => g.id));
  return game.questions.filter(q => groups.has(q.group) && q.playable);
}
function lobby(ctx) {
  const { game, params } = ctx, group = game.groups.find(g => g.id === params.get("group"));
  const scope = group?.scope || (params.get("scope") === "reading" ? "reading" : "meaning");
  const groups = game.groups.filter(g => g.scope === scope);
  const pool = candidates(game, scope, group?.id);
  const inScope = new Set(groups.map(g => g.id));
  const collection = game.questions.filter(q => group ? q.group === group.id : inScope.has(q.group));
  const bank = group ? collection : [];
  const countOptions = [...new Set([5, 10, 20].filter(n => n < pool.length).concat(pool.length))];
  return gameHead + `<div class="reader-title"><div class="eyebrow">پرسش‌های کتاب</div><h1>بازی قرابت</h1><p>یک دور بازی کن و بعد از هر انتخاب، پاسخ نویسنده را بخوان.</p></div>
    <nav class="filters" aria-label="نوع پرسش">${Object.entries(groupNames).map(([id,name])=>`<a class="chip" href="#/game?scope=${id}" ${scope===id?'aria-current="true"':""}>${name}</a>`).join("")}</nav>
    <div class="game-layout"><section class="panel game-setup"><h2>یک دور بازی</h2><form id="game-start">
      <label class="game-field">پرسش‌ها از<select name="group"><option value="">همهٔ پرسش‌های ${groupNames[scope]}</option>${groups.map(g=>`<option value="${esc(g.id)}" ${g===group?"selected":""}>${esc(g.title)}</option>`).join("")}</select></label>
      ${pool.length ? `<label class="game-field">تعداد سؤال<select name="count">${countOptions.map(n=>`<option value="${n}">${n === pool.length ? "همهٔ سؤال‌ها · " : ""}${fa(n)}</option>`).join("")}</select></label><button class="button">شروع بازی ${icon("arrow")}</button>` : "<p>سؤال امتیازی در این مجموعه در دسترس نیست.</p>"}
    </form></section><aside class="panel game-bank"><span class="tile-icon">${icon("book")}</span><h2>${group ? esc(group.title) : groupNames[scope]}</h2><p>${fa(collection.length)} سؤال در کتاب</p><p class="muted">${fa(pool.length)} سؤال برای بازی امتیازی${collection.length > pool.length ? " · " + fa(collection.length - pool.length) + " سؤال برای مطالعه" : ""}</p>
    ${group ? `<a class="text-link" href="${sourceUrl(group.questionTopic)}">پرسش‌ها در کتابخانه ${icon("arrow")}</a>` : `<p class="muted">برای باز کردن یک سؤال با شماره‌اش، مجموعهٔ آن را انتخاب کن.</p>`}</aside></div>
    ${bank.length ? `<section class="panel game-numbers"><h2>باز کردن سؤال با شماره</h2><div>${bank.map(q=>`<a href="${questionUrl(q.id)}" aria-label="سؤال ${fa(q.number)}${q.playable ? "" : "، مطالعه"}"${q.playable ? "" : ' class="study-number" title="برای مطالعه"'}>${fa(q.number)}${q.playable ? "" : icon("book")}</a>`).join("")}</div></section>` : ""}`;
}
function questionView(q, group, model) {
  const { round, step, choice } = model, revealed = Number.isInteger(choice);
  const accepted = revealed && q.correct.includes(choice);
  const keys = (label, values) => values?.length ? `<p><strong>${label}</strong> ${values.map(fa).join(" و ")}</p>` : "";
  const source = sourceUrl(group.questionTopic, q.questionLine);
  const answer = sourceUrl(group.answerTopic, q.answerLine);
  return gameHead + `<div class="game-title"><div><a class="eyebrow" href="#/game?group=${esc(group.id)}">${esc(group.title)}</a><h1>سؤال ${fa(q.number)}</h1></div>
    ${round ? `<div class="game-step">${fa(step + 1)} از ${fa(round.ids.length)}<progress value="${step+1}" max="${round.ids.length}"></progress></div>` : ""}</div>
    <section class="panel game-question" data-question="${esc(q.id)}"><h2>${bookMarkup(q.stem)}</h2>${!q.options.length ? `<a class="button secondary" href="${source}">متن و گزینه‌های سؤال در کتابخانه ${icon("arrow")}</a>` : ""}<div class="game-options">${q.options.map((option,i)=>{
      const n = i + 1;
      const status = revealed && q.correct.includes(n) ? "درست" : revealed && choice === n ? "انتخاب تو" : "";
      return `<button type="button" data-option="${n}" ${!q.playable || revealed?"disabled":""} class="game-option ${revealed && q.correct.includes(n) ? "correct" : (revealed && choice === n ? "incorrect" : "")}"><b>${fa(n)}</b><span>${bookMarkup(option)}</span>${status ? `<small>${status}</small>` : ""}</button>`;
    }).join("")}</div></section>
    ${revealed || !q.playable ? `<section class="panel game-analysis" tabindex="-1" aria-label="پاسخ کتاب"><h2>${!q.playable ? "بررسی در کتاب" : accepted ? "درست انتخاب کردی" : "پاسخ کتاب"}</h2>${q.playable ? `<strong>گزینه‌${q.correct.length > 1 ? "های " : "ٔ "}${q.correct.map(fa).join(" و ")}</strong>` : `<p>${esc(q.reason || "این سؤال برای مطالعه در دسترس است.")}</p>${keys("کلید چاپی",q.printedKey)}${keys("گزینه‌های بررسی‌شده در توضیح نویسنده",q.analysisKey)}`}${q.analysis ? `<p class="analysis-text">${bookMarkup(q.analysis)}</p>` : ""}<div class="game-sources"><a href="${answer}">پاسخ در کتابخانه</a><a href="${source}">متن سؤال در کتابخانه</a></div><div data-map-links></div></section>` : ""}
    <div class="game-actions">${revealed && round ? `<a class="button" href="${esc(roundUrl(round, step+1))}">${step + 1 === round.ids.length ? "نتیجهٔ این دور" : "سؤال بعدی"} ${icon("arrow")}</a>` : ""}
    ${!round ? `<a class="button secondary" href="#/game?group=${esc(group.id)}">سؤال‌های این مجموعه</a>` : ""}</div>`;
}
function getModel(ctx) {
  const { game, params } = ctx;
  const round = currentRound();
  if (params.has("round") && round?.id === params.get("round") && Array.isArray(round.ids)) {
    const next = round.ids.findIndex(id => !Number.isInteger(round.choices[id]));
    const rawStep = Number(params.get("step")) || 0;
    const step = Math.max(0, Math.min(Math.floor(rawStep), next < 0 ? round.ids.length : next));
    if (step >= round.ids.length) return { round, finished: true };
    const q = game.questions.find(q => q.id === round.ids[step]);
    if (q) return { q, round, step, choice: round.choices[q.id] };
  }
  const q = game.questions.find(q => q.id === params.get("question"));
  return q ? { q } : {};
}
function summary(ctx, round) {
  const byId = new Map(ctx.game.questions.map(q => [q.id, q]));
  const correct = round.ids.filter(id => byId.get(id)?.correct.includes(round.choices[id])).length;
  return gameHead + `<section class="panel game-summary"><div class="eyebrow">پایان دور</div><h1>${fa(correct)} پاسخ درست از ${fa(round.ids.length)}</h1><a class="button" href="#/game?${round.group ? "group=" + esc(round.group) : "scope=" + esc(round.scope)}">یک دور دیگر ${icon("arrow")}</a>
    <details><summary>مرور سؤال‌های این دور</summary>${round.ids.map((id,i)=>`<a class="topic-row" href="${esc(roundUrl(round,i))}"><span>${esc(ctx.game.groups.find(g=>g.id===byId.get(id)?.group)?.title)} · سؤال ${fa(byId.get(id)?.number)}</span><b>${byId.get(id)?.correct.includes(round.choices[id]) ? "درست" : "نادرست"}</b></a>`).join("")}</details></section>`;
}
export function gameView(ctx) {
  const model = getModel(ctx);
  if (model.finished) return summary(ctx, model.round);
  if (model.q) return questionView(model.q, ctx.game.groups.find(g=>g.id === model.q.group), model);
  return lobby(ctx);
}
export function mapNodes(data, q, group) {
  if (!mapIndexes.has(data)) {
    const nodes = new Map(data.nodes.map(n => [n.id, n]));
    const byTopic = new Map(), occurrences = new Map();
    for (const edge of data.edges) {
      let entries = byTopic.get(edge.topicId);
      if (!entries) { entries = new Map(); byTopic.set(edge.topicId, entries); }
      for (const id of [edge.from, edge.to]) {
        const n = nodes.get(id);
        if (!n || !["verse","phrase"].includes(n.type)) continue;
        entries.set(id,n);
        if (edge.kind === "occurrence" && edge.line) {
          if (!occurrences.has(edge.topicId)) occurrences.set(edge.topicId, []);
          occurrences.get(edge.topicId).push({ node: n, line: edge.line });
        }
      }
    }
    for (const node of data.nodes) {
      if (node.type !== "phrase" || !node.topicId) continue;
      if (!byTopic.has(node.topicId)) byTopic.set(node.topicId, new Map());
      byTopic.get(node.topicId).set(node.id, node);
    }
    mapIndexes.set(data, { byTopic, occurrences });
  }
  const { byTopic, occurrences } = mapIndexes.get(data);
  const passages = [q.stem,...q.options].map(searchForm);
  const candidates = byTopic.get(group.questionTopic);
  const result = new Set();
  for (const entry of occurrences.get(group.questionTopic) || []) {
    if (entry.line >= q.questionLine && entry.line <= q.questionEndLine) result.add(entry.node);
  }
  for (const n of candidates?.values() || []) {
    const first = searchForm(n.a || n.label), second = searchForm(n.b);
    if (first.length >= 12 && passages.some(text => text.includes(first) && text.includes(second))) result.add(n);
  }
  return [...result];
}
async function attachMap(ctx, root, q, group) {
  const box = root.querySelector("[data-map-links]");
  if (!box) return;
  try {
    const data = await ctx.load("discover");
    if (!box.isConnected) return;
    const nodes = mapNodes(data, q, group);
    if (nodes.length) box.innerHTML = `<details class="game-map"><summary>بیت‌های این سؤال روی نقشه</summary>${nodes.map(n=>`<a href="#/discover?node=${encodeURIComponent(n.id)}">${esc(n.label)} ${icon("arrow")}</a>`).join("")}</details>`;
  } catch { /* Question and answer remain accessible during a failed map load. */ }
}
export function bindGame(ctx, root) {
  const form = root.querySelector("#game-start");
  if (form) {
    const id = ctx.params.get("group");
    const scope = ctx.game.groups.find(g=>g.id===id)?.scope || (ctx.params.get("scope")==="reading"?"reading":"meaning");
    form.elements.group.addEventListener("change", () => ctx.go("#/game?" + new URLSearchParams({ scope, group: form.elements.group.value })));
    form.addEventListener("submit", ev => {
      ev.preventDefault();
      const group = form.elements.group.value, ids = draw(candidates(ctx.game, scope, group).map(q=>q.id), Number(form.elements.count.value));
      if (!ids.length) return;
      const round = { id: Math.random().toString(36).slice(2,12), ids, choices: {}, group, scope };
      saveRound(round); ctx.go(roundUrl(round, 0));
    });
    return;
  }
  const model = getModel(ctx), q = model.q;
  if (!q) return;
  const group = ctx.game.groups.find(g=>g.id === q.group);
  if (Number.isInteger(model.choice) || !q.playable) { attachMap(ctx,root,q,group); return; }
  root.querySelector(".game-options")?.addEventListener("click", ev => {
    const button = ev.target.closest("[data-option]");
    if (!button || button.disabled) return;
    model.choice = Number(button.dataset.option);
    if (model.round) { model.round.choices[q.id] = model.choice; saveRound(model.round); }
    root.innerHTML = questionView(q, group, model);
    root.querySelector(".game-analysis").focus();
    attachMap(ctx,root,q,group);
  });
}
