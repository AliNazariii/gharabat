import { esc, fa, icon, workshopItems, categories, cardsList } from "./ui.js";
import { libraryView, bindLibrary } from "./library.js";
import { practiceView, bindPractice } from "./practice.js";
import { studioView, bindStudio } from "./studio.js";

const main = document.querySelector("#content"),
  modal = document.querySelector("#share-modal"),
  notice = document.querySelector("#notice");
let data,
  noticeTimer,
  firstRoute = true,
  routeToken = 0;
const practiceModes = ["paths", "bridge", "evidence", "reading"];
const studioModes = ["search", "rewrite", "dialogue"];
const routeName = (mode) =>
  workshopItems.find((w) => w.id === mode)?.title ||
  { home: "پیشخوان", library: "کتابخانه", workshops: "کارگاه‌ها" }[mode] ||
  "صفحه پیدا نشد";
const go = (route) => {
  const hash = route.startsWith("#") ? route : "#/" + route.replace(/^\//, "");
  if (location.hash === hash) return;
  location.hash = hash;
};
function toast(text) {
  notice.textContent = text;
  notice.classList.add("visible");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => notice.classList.remove("visible"), 2800);
}
function openDialog(title, html) {
  modal.querySelector("#modal-title").textContent = title;
  modal.querySelector("#modal-body").innerHTML = html;
  if (!modal.open) modal.showModal();
}
async function share(route, title) {
  const hash = String(route).replace(/^#?\/?/, "");
  const url = new URL(location.pathname, location.origin);
  url.hash = "/" + hash;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share({ title, url: url.href });
      return true;
    } catch (error) {
      if (error.name === "AbortError") return false;
    }
  }
  try {
    await navigator.clipboard.writeText(url.href);
    toast("پیوند کپی شد.");
    return true;
  } catch {
    openDialog(
      "پیوند اشتراک‌گذاری",
      `<label class="field-label" for="share-url">پیوند را کپی کن</label><input id="share-url" dir="ltr" readonly value="${esc(url.href)}">`,
    );
    modal.querySelector("input").select();
    return false;
  }
}
document
  .querySelector("#close-modal")
  .addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.close();
});
document.querySelector(".skip").addEventListener("click", (e) => {
  e.preventDefault();
  main.focus();
});
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !modal.open &&
    !e.target.closest('input, textarea, select, [contenteditable="true"]')
  ) {
    e.preventDefault();
    go("#/search");
  }
});
const crumb = (title) =>
  `<div class="crumb"><a href="#/">پیشخوان</a> / <a href="#/workshops">کارگاه‌ها</a><span> / ${esc(title)}</span></div>`;
const today = new Date();
const daySeed =
  Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000;
let shelfIndex;
function verseShelf(ctx) {
  if (!ctx.verses.length) return "";
  shelfIndex ??= Math.floor(daySeed) % ctx.verses.length;
  const v = ctx.verses[shelfIndex],
    pair = ctx.topicIndex.get(v.topicId);
  return `<section class="poem-shelf"><div class="quote-glyph" aria-hidden="true">”</div><div><div class="eyebrow">از میان بیت‌های کتاب</div><blockquote>${esc(v.a)}<span> / </span>${esc(v.b)}</blockquote><div class="quote-meta">${v.poet ? `<span>${esc(v.poet)}</span>` : ""} ${pair ? `<a href="#/library?topic=${esc(v.topicId)}">${esc(pair.t.title)}</a>` : ""}</div></div><button class="icon-button" type="button" data-shuffle title="بیت دیگر" aria-label="بیت دیگر">${icon("shuffle")}</button></section>`;
}
function homeView(ctx) {
  return `<section class="hero"><div class="hero-art" aria-hidden="true"></div><div class="hero-inner">
    <div class="hero-kicker"><span></span> کارگاه قرابت معنایی</div>
    <h1>از یک بیت،<br><em>به بیتی دیگر</em></h1>
    <p>بیت‌های فارسی را کنار هم بخوان و کشف کن کجای حرفشان به هم می‌رسد.</p>
    <a class="hero-cta" href="#/bridge">شروع با بیتِ پل ${icon("arrow")}</a></div></section>
    <section class="home-work"><div class="section-heading"><div class="heading-label"><span class="mini-mark"></span><h2>کارگاه‌های قرابت</h2></div><a class="text-link" href="#/workshops">همهٔ کارگاه‌ها ${icon("arrow")}</a></div><div class="card-grid">${cardsList(workshopItems.slice(0, 3))}</div></section>
    <div id="verse-shelf">${verseShelf(ctx)}</div>
    <section class="book-callout"><span class="tile-icon">${icon("book")}</span><div><h2>کتابخانهٔ قرابت</h2><p>مبحثی را انتخاب کن و بیت‌ها و توضیح‌هایش را کنار هم بخوان.</p></div><a class="button secondary" href="#/library">باز کردن کتابخانه ${icon("arrow")}</a></section>`;
}
function workshopsView(ctx) {
  const selected = Object.hasOwn(categories, ctx.params.get("group"))
    ? ctx.params.get("group")
    : "all";
  const options = Object.entries(categories)
    .map(
      ([k, name]) =>
        `<a class="chip filter" ${k === selected ? 'aria-current="true"' : ""} href="#/workshops${k === "all" ? "" : "?group=" + k}">${name}</a>`,
    )
    .join("");
  return `<div class="crumb"><a href="#/">پیشخوان</a> / کارگاه‌ها</div><div class="reader-title"><h1>کارگاه‌های قرابت</h1></div><nav class="filters" aria-label="نوع کارگاه">${options}</nav><div class="card-grid all-cards">${cardsList(workshopItems.filter((w) => selected === "all" || w.category === selected))}</div>`;
}
async function bundle() {
  const [book, verses, practice] = await Promise.all(
    ["book", "verses", "practice"].map(async (n) => {
      const r = await fetch("/data/" + n + ".json");
      if (!r.ok) throw new Error("data");
      return r.json();
    }),
  );
  const topicIndex = new Map(
    book.sections.flatMap((s) => s.topics.map((t) => [t.id, { s, t }])),
  );
  return { book, verses, practice, topicIndex };
}
function focusMain() {
  main.focus({ preventScroll: true });
}
async function render() {
  const token = ++routeToken;
  try {
    data ??= bundle().catch((error) => {
      data = null;
      throw error;
    });
    const corpus = await data;
    if (token !== routeToken) return;
    const hash = location.hash.replace(/^#\/?/, "");
    const split = hash.indexOf("?"),
      mode = (split === -1 ? hash : hash.slice(0, split)) || "home",
      params = new URLSearchParams(split === -1 ? "" : hash.slice(split + 1));
    const ctx = { ...corpus, params, esc, fa, share, go };
    document.title = "قرابت | " + routeName(mode);
    main.dataset.mode = mode;
    let html;
    if (mode === "home") html = homeView(ctx);
    else if (mode === "workshops") html = workshopsView(ctx);
    else if (mode === "library") html = libraryView(ctx);
    else if (practiceModes.includes(mode))
      html = crumb(routeName(mode)) + practiceView(mode, ctx);
    else if (studioModes.includes(mode))
      html = crumb(routeName(mode)) + studioView(mode, ctx);
    else
      html =
        '<section class="panel"><h1>این صفحه پیدا نشد</h1><a class="button" href="#/">بازگشت به پیشخوان</a></section>';
    if (modal.open) modal.close();
    main.innerHTML = html;
    const section =
      mode === "home" ? "home" : mode === "library" ? "library" : "workshops";
    for (const a of document.querySelectorAll("[data-nav]")) {
      if (a.dataset.nav === section) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    if (!firstRoute) {
      focusMain();
      window.scrollTo(0, 0);
    }
    firstRoute = false;
    if (mode === "library") bindLibrary(ctx, main);
    if (practiceModes.includes(mode)) await bindPractice(mode, ctx, main);
    if (studioModes.includes(mode)) await bindStudio(mode, ctx, main);
    if (mode === "home")
      main.querySelector("#verse-shelf").addEventListener("click", (e) => {
        if (!e.target.closest("[data-shuffle]")) return;
        shelfIndex = (shelfIndex + 1) % ctx.verses.length;
        main.querySelector("#verse-shelf").innerHTML = verseShelf(ctx);
        main.querySelector("[data-shuffle]").focus();
      });
  } catch (error) {
    if (token !== routeToken) return;
    console.error(error);
    main.innerHTML =
      '<section class="panel"><h1>صفحه باز نشد</h1><p>اتصال به سرور کتاب را بررسی کن و دوباره تلاش کن.</p><button class="button" id="retry-load">تلاش دوباره</button></section>';
    main.querySelector("#retry-load").addEventListener("click", render);
  }
}
window.addEventListener("hashchange", render);
render();
