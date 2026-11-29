// Colloquial expressions expand searches for the corresponding concepts.
const hints = {
  "mystic-06": "همه چیز زیباست|زیبایی جهان|خوبی را ببین|دنیا قشنگه",
  "mystic-10": "عشق زمینی|عشق آسمانی|از عشق تو به خدا",
  "mystic-16": "از روز ازل|از اول عاشق|عشق ازلی",
  "mystic-18": "تا ابد|عشق ابدی|عشق میماند",
  "love-28": "دشنام یار|فحشش|حرف تلخ یار",
  "love-34": "جذابیت|دلربایی|زیبایی خاص|یه چیزی داره",
  "love-01": "زندگی بی عشق|بدون عشق|عشق زندگی|دلمرده",
  "love-25": "خواسته خودم|از خودگذشتگی عاشق|دلخواه یار",
  "love-26": "تسلیم عشقم|در اختیار یار|راضی به خواسته تو",
  "love-45": "عشق بعد مرگ|گل از خاک عاشق|مرگ عاشق",
  "love-46": "گل بنفشه|بنفشه غمگین|سر به زیر",
  "mystic-01": "به دلت نگاه کن|صدق دل|درون خودم|حرف دلم",
  "mystic-02": "پاکدلم|دلم صافه|دل صاف|پاکی دل",
  "didactic-08": "به فکر بقیه|غم دیگران|غمخوار|همدلی|هوای بقیه",
  "didactic-09": "دست رفیقمو بگیرم|کمک به دوست|کمک به نیازمند|دستگیری",
  "didactic-14": "حرف حق|راستشو بگو|راستگویی|دروغ نگم",
  "didactic-25": "رفیق بد|دوست بد|همنشین بد|با بدها نگرد",
  "didactic-01": "صلح|سازش|آشتی|دعوا نکن|باهم کنار بیایم",
  "didactic-02": "بدی را با خوبی|جوابش را با خوبی بده|ببخش|گذشت",
  "didactic-07": "فداکاری|ایثار|از خودم بگذرم|به خاطر دیگران",
  "didactic-13": "ناامیدی|ناامید نشو|امیدوار باش|هنوز امید هست|بن بست",
  "didactic-15":
    "قانع|قانعم|قانع باشم|به کم راضیم|به کم راضی|به داشته هام|همین قدر بسه|همینم کافیه|ساده زیستی|قناعت",
  "didactic-16": "حریص|طمع|زیاده خواهی|بیشتر خواستن",
  "didactic-17":
    "منت|منت نبرم|زیر بار منت|عزت نفس|دستم جلوی کسی|محتاج کسی|عزت نفسم|سربلند",
  "didactic-18": "روی پای خودم|دسترنج|کسب و کار خودم|نان بازو",
  "didactic-20": "تواضع|فروتن|مغرور نباش|خاکی",
  "didactic-22": "ریا|تظاهر|ظاهرسازی|دورویی|خودنمایی",
  "didactic-26":
    "هیچی موندنی نیست|هیچ چیز ماندنی نیست|همیشگی نیست|دوام نداره|روزی میگذره|اینم میگذره|بالا و پایین|گذرای دنیا|گذرا|بی ثباتی|ناپایدار",
  "didactic-27": "قدرت همیشگی نیست|از تخت افتاد|سقوط پادشاه",
  "didactic-28":
    "وقت داره میگذره|عمر کوتاهه|زود گذشت|زمان میگذره|چشم به هم زدم",
  "didactic-32":
    "نام نیک|خوشنام|خوش نام|یادگار|اثر خوب|به خوبی یاد|یاد خوبی|ازم چی میمونه|اسم خوب|بعد از مرگ",
  "didactic-35": "اول فکر کن|قبل حرف زدن|نسنجیده",
  "didactic-36": "کم حرف|کوتاه بگو|مختصر",
  "didactic-55": "ظاهر و باطن|زیبایی درون|ظاهر مهم نیست",
  "mystic-03": "خدا نزدیکه|خدا پیش ماست|تنها نیستم",
  "mystic-19": "عقل و دل|عقلم|دلم یه چیز میگه|منطق و عشق|عقل و عشق",
  "mystic-22": "ریاکار|ریا|تظاهر به دینداری",
  "mystic-29": "خودم مانعم|مانع خودمم|از خودم بگذرم|حجاب خودم",
  "mystic-36": "خوش باش|شاد باش|غم نخور|خوشی|غصه نخور",
  "mystic-37":
    "دم را غنیمت|دم غنیمت|قدر امروز|همین حالا|لحظه حال|در لحظه|امروز را دریاب|زندگی کن",
  "love-05": "عشق همیشگی|عشق ماندگار|عشق نمیمیره",
  "love-09": "فقط عاشق میفهمه|درکم نمیکنه",
  "love-11": "نمیتونم بگم|عشق به زبان|قابل گفتن نیست",
  "love-12": "عشق لو میره|پنهان کردن عشق|راز عشقم",
  "love-17": "خوابم نمیبره|بی خواب|بیخوابی|شب بیداری",
  "love-20": "تحمل سختی|سختی عشق|راه عشق",
  "love-22": "دلتنگ|دلتنگم|دوری|فراق|دیدار|دیدنت|دلم تنگ شده|دوری و دیدار",
  "love-23": "منتظرتم|امید دیدار|صبر عاشق",
  "love-24": "بی وفایی|بی وفاست|من وفادارم|پای عشقم|با اینکه رفت",
  "love-27": "از دوست|هرچی از تو|تلخی هم شیرینه",
  "love-29": "جفا|بی مهری|ظرف لیلی|جور یار|بی محلی|قهرش هم",
  "love-30": "اندوه عشق|با غمش خوشم",
  "love-32": "جان فدا|فدات|جانم برای تو",
  "love-41": "زبان چشم|با نگاه|چشمات میگن",
};
const families = [
  ["didactic-15", "didactic-16", "didactic-17", "didactic-18"],
  [
    "didactic-26",
    "didactic-27",
    "didactic-28",
    "mystic-36",
    "mystic-37",
    "didactic-32",
  ],
  ["love-22", "love-23", "love-24", "love-27", "love-29", "love-30"],
  ["mystic-19", "mystic-29", "mystic-03", "love-11", "love-12"],
];
const exampleQueries = [
  "زیر بار منت کسی نرم",
  "هیچی موندنی نیست",
  "قدر امروز رو بدونم",
];
const faStop = new Set(
  "من تو اون او یه یک یکی برای درباره در مورد این آن هست است باشه باشم بود می ام را رو که از به با و یا هم هر ما منم تا ای چه اما دارم میخوام یه بیت بیتی شعر حرفم بگه کنه کن دنبال انگار بیشتر مثلا مثل رویم داره واسه خیلی چیز چیزی فک فکر میکنم یه جور کسی".split(
    " ",
  ),
);

export function normalizeFa(input) {
  return String(input ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/ك/g, "ک")
    .replace(/[يىئ]/g, "ی")
    .replace(/[ةۀ]/g, "ه")
    .replace(/[أإٱ]/g, "ا")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[\u200c\u200d]/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function tokens(text) {
  return [
    ...new Set(
      normalizeFa(text)
        .split(" ")
        .filter((w) => w.length > 1 && !faStop.has(w)),
    ),
  ];
}
function contains(whole, part) {
  return (" " + whole + " ").includes(" " + part + " ");
}
function index(ctx) {
  if (cachedIndex.has(ctx.book)) return cachedIndex.get(ctx.book);
  const topics = new Map();
  for (const section of ctx.book.sections) {
    for (const t of section.topics) topics.set(t.id, t);
  }
  const available = [...new Set(ctx.verses.map((v) => v.topicId))].filter(
    (id) => topics.has(id),
  );
  const words = new Map();
  for (const v of ctx.verses)
    words.set(v.id, new Set(tokens(v.a + " " + v.b + " " + (v.poet || ""))));
  const concepts = available.map((id) => {
    const title = topics.get(id).title;
    const phrases = [
      normalizeFa(title),
      ...(hints[id] || "").split("|").filter(Boolean).map(normalizeFa),
    ];
    return {
      id,
      title,
      phrases,
      titleWords: tokens(title),
      aliasWords: new Set(phrases.slice(1).flatMap(tokens)),
    };
  });
  const library = [...topics.values()]
    .filter(
      (t) =>
        /^(love|mystic|didactic)-\d+$/.test(t.id) && !available.includes(t.id),
    )
    .map((t) => ({
      topic: t,
      title: normalizeFa(t.title),
      first: new Set(tokens(t.text.slice(0, 480))),
      aliases: (hints[t.id] || "").split("|").filter(Boolean).map(normalizeFa),
    }));
  const data = { topics, available, words, concepts, library };
  cachedIndex.set(ctx.book, data);
  return data;
}
const cachedIndex = new WeakMap();

export function findVerses(ctx, query, focus = "") {
  const data = index(ctx);
  const q = normalizeFa(query);
  const words = tokens(q);
  const concepts = new Map(
    data.concepts.map((c) => {
      const phrase = c.phrases.reduce(
        (best, p) =>
          p && contains(q, p)
            ? Math.max(best, 7 + 3 * p.split(" ").length)
            : best,
        0,
      );
      const wordScore = words.reduce(
        (n, w) =>
          n + (c.titleWords.includes(w) ? 5 : c.aliasWords.has(w) ? 3 : 0),
        0,
      );
      return [c.id, phrase + wordScore];
    }),
  );
  return ctx.verses
    .filter((v) => !focus || focus === v.topicId)
    .map((v) => {
      const exact =
        q.length > 2 &&
        (normalizeFa(v.a + " " + v.b).includes(q) ||
          normalizeFa(v.poet || "") === q)
          ? 10
          : 0;
      const hits = words.reduce(
        (count, w) => count + Number(data.words.get(v.id).has(w)),
        0,
      );
      return {
        verse: v,
        score: (concepts.get(v.topicId) || 0) + hits * 2 + exact,
      };
    })
    .filter((r) => r.score > 0 || focus)
    .sort((a, b) => b.score - a.score);
}

function route(mode, params) {
  const search = new URLSearchParams(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== "",
    ),
  ).toString();
  return "#/" + mode + (search ? "?" + search : "");
}

function quote(ctx, v) {
  const { esc } = ctx;
  const title = index(ctx).topics.get(v.topicId)?.title;
  return `<div class="search-quote"><p class="search-couplet"><span>${esc(v.a)}</span><span>${esc(v.b)}</span></p>${v.poet || title ? `<div class="search-meta">${v.poet ? `<span>${esc(v.poet)}</span>` : ""}${title ? `<span>${esc(title)}</span>` : ""}</div>` : ""}</div>`;
}
function hero(title, text) {
  return `<header class="section-head search-heading"><h1 class="page-title">${title}</h1><p>${text}</p></header>`;
}
export function searchView(ctx) {
  const { esc } = ctx;
  const q = (ctx.params.get("q") || "").trim().slice(0, 180);
  const focusParam = ctx.params.get("focus");
  const data = index(ctx);
  const focus = data.available.includes(focusParam) ? focusParam : "";
  const results = findVerses(ctx, q, focus);
  const matching = [...new Set(results.map((r) => r.verse.topicId))];
  const alternates = [
    ...new Set([
      ...matching.slice(0, 4),
      ...families.filter((ids) => ids.includes(focus || matching[0])).flat(),
    ]),
  ]
    .filter((id) => data.available.includes(id))
    .slice(0, 8);
  const initial = !q && !focus;
  const maxRows = Math.min(
    120,
    Math.max(8, Number(ctx.params.get("limit")) || 8),
  );
  const shown = results.slice(0, maxRows);
  const phrase = normalizeFa(q);
  const parts = tokens(q);
  const relatedTopics =
    phrase && !focus
      ? data.library
          .map((t) => {
            const titleHits = parts.filter((w) => contains(t.title, w)).length;
            const bodyHits = parts.filter((w) => t.first.has(w)).length;
            const direct =
              t.title.includes(phrase) ||
              t.aliases.some((alias) => contains(phrase, alias));
            const score =
              (direct ? 12 : 0) +
              titleHits * 3 +
              (parts.length > 1 && bodyHits >= 2 ? bodyHits : 0);
            return { topic: t.topic, score };
          })
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 6)
          .map((r) => r.topic)
      : [];
  return (
    hero(
      "یک بیت برای این حرف",
      "فکرت را به زبان خودت بنویس و ردّ آن را در بیت‌های کتاب بگیر.",
    ) +
    `
    <div class="panel search-box"><form class="search-form">
      <label for="search-query">دنبال چه معنایی می‌گردی؟</label>
      <div class="search-inputrow"><input id="search-query" name="q" type="search" value="${esc(q)}" placeholder="مثلاً زیر بار منت کسی نرم" maxlength="180" required><button class="button" type="submit">پیدا کردن بیت</button></div>
    </form><div class="search-tags">${exampleQueries.map((s) => `<a class="chip" href="${esc(route("search", { q: s }))}">${esc(s)}</a>`).join("")}</div></div>
    ${alternates.length ? `<section class="search-refine"><h2>منظورم نزدیک‌تر است به…</h2><div class="search-tags">${focus ? `<a class="chip" href="${esc(route("search", { q }))}">همهٔ نتیجه‌ها</a>` : ""}${alternates.map((id) => `<a class="chip ${focus === id ? "search-selected" : ""}" ${focus === id ? 'aria-current="true"' : ""} href="${esc(route("search", { q, focus: id }))}">${esc(data.topics.get(id).title)}</a>`).join("")}</div></section>` : ""}
    ${
      !initial
        ? `<section class="search-results" aria-label="بیت‌های پیدا شده"><h2>${focus ? esc(data.topics.get(focus).title) : "بیت‌های نزدیک"}</h2>
      ${shown.length ? shown.map(({ verse: v }) => `<article class="panel search-box">${quote(ctx, v)}</article>`).join("") : '<p class="panel search-box">بیتی با این عبارت پیدا نشد. یک واژهٔ کلیدی یا یکی از عبارت‌های پیشنهادی را امتحان کن.</p>'}
      ${results.length > shown.length ? `<a class="button secondary" href="${esc(route("search", { q, focus, limit: maxRows + 8 }))}">نمایش بیت‌های بیشتر</a>` : ""}</section>`
        : ""
    }
      ${relatedTopics.length ? `<section class="search-results"><h2>عنوان‌های مرتبط در متن کتاب</h2>${relatedTopics.map((t) => `<div class="panel search-related"><a href="${esc(route("library", { topic: t.id }))}"><strong>${esc(t.title)}</strong></a></div>`).join("")}</section>` : ""}`
  );
}

export function bindSearch(ctx, root) {
  const form = root.querySelector(".search-form");
  form.onsubmit = (event) => {
    event.preventDefault();
    const value = form.elements.q.value.trim();
    if (value) ctx.go(route("search", { q: value }));
  };
}
