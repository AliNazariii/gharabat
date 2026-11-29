import { esc, fa, icon } from "./ui.js";
import { libraryView, bindLibrary } from "./library.js";
import { searchView, bindSearch } from "./search.js";
import { gameView, bindGame } from "./game.js";
import { discoverView, bindDiscover } from "./discover.js";

const main = document.querySelector("#content");
const navSearch = document.querySelector("#nav-search");
const names = { home: "پیشخوان", library: "کتابخانه", discover: "کشف", game: "بازی قرابت", search: "جست‌وجو" };
const files = new Map();
let token = 0, first = true, topicIndex;

function load(name) {
  if (!files.has(name)) {
    files.set(name, fetch("./data/" + name + ".json").then(r => {
      if (!r.ok) throw new Error(name + " " + r.status);
      return r.json();
    }).catch(error => { files.delete(name); throw error; }));
  }
  return files.get(name);
}
function go(route) {
  location.hash = route.startsWith("#") ? route : "#/" + route.replace(/^\//, "");
}
navSearch.addEventListener("submit", e => {
  e.preventDefault();
  const q = navSearch.elements.q.value.trim();
  go(q ? "#/search?" + new URLSearchParams({ q }) : "#/search");
});
document.querySelector(".skip").addEventListener("click", e => {
  e.preventDefault();
  main.focus();
});
document.addEventListener("keydown", e => {
  if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey &&
      !e.target.closest("input, textarea, select, [contenteditable=true]")) {
    e.preventDefault();
    navSearch.elements.q.focus();
    navSearch.elements.q.select();
  }
});

const entries = [
  ["discover?view=life", "paths", "jade", "زندگی یک بیت", "یک بیت را در بخش‌های مختلف کتاب دنبال کن و ببین هر بار برای توضیح چه چیزی آمده است."],
  ["discover?view=unfold", "feather", "clay", "بیت بازشونده", "خوانش‌های یک بیت را کنار هم بگذار و اثر مکث و ترتیب واژه‌ها را ببین."],
  ["game", "layers", "blue", "بازی قرابت", "به سؤال‌های کتاب جواب بده، بعد انتخابت را با پاسخ و توضیح نویسنده بسنج."],
];
function homeView() {
  return `<section class="hero"><div class="hero-art" aria-hidden="true"></div><div class="hero-inner">
    <div class="hero-kicker"><span></span> تناسب مفهومی و قرابت معنایی</div><h1>از یک بیت،<br><em>به بیتی دیگر</em></h1>
    <p>از یک بیت شروع کن. پیوندش را با بیت‌های دیگر ببین و دلیل هر پیوند را در کتاب بخوان.</p>
    <a class="hero-cta" href="#/discover">باز کردن نقشهٔ قرابت ${icon("arrow")}</a></div></section>
    <section class="home-work"><div class="section-heading"><div class="heading-label"><span class="mini-mark"></span><h2>خواندن و مقایسهٔ بیت‌ها</h2></div></div>
    <div class="card-grid">${entries.map(([url, glyph, color, title, detail]) =>
      `<a class="work-card ${color}" href="#/${url}"><div class="card-line"><span class="tile-icon">${icon(glyph)}</span></div><h3>${title}</h3><p>${detail}</p><span class="card-arrow">${icon("arrow")}</span></a>`).join("")}</div></section>
    <section class="book-callout"><span class="tile-icon">${icon("book")}</span><div><h2>کتابخانهٔ قرابت</h2><p>همهٔ فصل‌ها، تمرین‌ها، بسته‌های پرسش و پاسخ و پیوست‌های کتاب.</p></div><a class="button secondary" href="#/library">فهرست کتاب ${icon("arrow")}</a></section>`;
}
const views = { home: homeView, library: libraryView, search: searchView, discover: discoverView, game: gameView };
const binders = { library: bindLibrary, search: bindSearch, discover: bindDiscover, game: bindGame };
async function render() {
  const current = ++token;
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split(/\?(.*)/s);
  const mode = path || "home", params = new URLSearchParams(query);
  try {
    const ctx = { params, esc, fa, go, load };
    if (mode !== "home" && Object.hasOwn(views, mode)) {
      const [book, discovery, game] = await Promise.all([
        load("book"),
        mode === "discover" ? load("discover") : null,
        mode === "game" ? load("game") : null,
      ]);
      topicIndex ??= new Map(book.sections.flatMap(s => s.topics.map(t => [t.id, { s, t }])));
      Object.assign(ctx, { book, topicIndex, discover: discovery, game });
    }
    if (current !== token) return;
    document.title = (names[mode] || "صفحه پیدا نشد") + " | قرابت";
    main.dataset.mode = mode;
    main.innerHTML = Object.hasOwn(views, mode) ? views[mode](ctx) : '<section class="panel"><h1>این صفحه پیدا نشد</h1><a class="button" href="#/">پیشخوان</a></section>';
    for (const a of document.querySelectorAll("[data-nav]")) {
      if (a.dataset.nav === mode) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    navSearch.elements.q.value = mode === "search" ? params.get("q") || "" : "";
    if (!first) { main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    first = false;
    if (Object.hasOwn(binders, mode)) binders[mode](ctx, main);
  } catch (error) {
    if (current !== token) return;
    console.error(error);
    main.innerHTML = '<section class="panel"><h1>صفحه باز نشد</h1><button type="button" class="button">تلاش دوباره</button></section>';
    main.querySelector("button").addEventListener("click", render);
  }
}
window.addEventListener("hashchange", render);
render();
