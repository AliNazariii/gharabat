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
  const canon = new Map(ctx.verses.map((v) => [v.id, v]));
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
      first: new Set(tokens(t.pages[0].text.slice(0, 480))),
      aliases: (hints[t.id] || "").split("|").filter(Boolean).map(normalizeFa),
    }));
  const data = { topics, canon, available, words, concepts, library };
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

function quote(ctx, v, meta = true) {
  const { esc } = ctx;
  const title = index(ctx).topics.get(v.topicId)?.title;
  return `<div class="studio-quote"><p class="studio-couplet"><span>${esc(v.a)}</span><span>${esc(v.b)}</span></p>${meta && (v.poet || title) ? `<div class="studio-meta">${v.poet ? `<span>${esc(v.poet)}</span>` : ""}${title ? `<span>${esc(title)}</span>` : ""}</div>` : ""}</div>`;
}
function hero(title, text) {
  return `<header class="section-head studio-heading"><h1 class="page-title">${title}</h1><p>${text}</p></header>`;
}
function errorText(error) {
  return error instanceof TypeError
    ? "اتصال به برنامه برقرار نشد. دوباره تلاش کنید."
    : error.message || "دوباره تلاش کنید.";
}
async function api(path, body) {
  const response = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { credentials: "same-origin", cache: "no-store" },
  );
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("پاسخ سرور خوانده نشد. دوباره تلاش کنید.");
  }
  if (!response.ok)
    throw Object.assign(new Error(payload.error || "درخواست انجام نشد."), {
      status: response.status,
    });
  return payload;
}

function searchView(ctx) {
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
    <div class="panel studio-box"><form data-studio="search" class="studio-search">
      <label for="studio-query">دنبال چه معنایی می‌گردی؟</label>
      <div class="studio-inputrow"><input id="studio-query" name="q" type="search" value="${esc(q)}" placeholder="مثلاً زیر بار منت کسی نرم" maxlength="180" required><button class="button" type="submit">پیدا کردن بیت</button></div>
    </form><div class="studio-tags">${exampleQueries.map((s) => `<a class="chip" href="${esc(route("search", { q: s }))}">${esc(s)}</a>`).join("")}</div></div>
    ${alternates.length ? `<section class="studio-refine"><h2>منظورم نزدیک‌تر است به…</h2><div class="studio-tags">${focus ? `<a class="chip" href="${esc(route("search", { q }))}">همهٔ نتیجه‌ها</a>` : ""}${alternates.map((id) => `<a class="chip ${focus === id ? "studio-selected" : ""}" ${focus === id ? 'aria-current="true"' : ""} href="${esc(route("search", { q, focus: id }))}">${esc(data.topics.get(id).title)}</a>`).join("")}</div></section>` : ""}
    ${
      !initial
        ? `<section class="studio-results" aria-label="بیت‌های پیدا شده"><h2>${focus ? esc(data.topics.get(focus).title) : "بیت‌های نزدیک"}</h2>
      ${shown.length ? shown.map(({ verse: v }) => `<article class="panel studio-box">${quote(ctx, v)}<div class="studio-links"><a href="${esc(route("rewrite", { verse: v.id }))}">بازآفرینی این بیت</a><a href="${esc(route("dialogue", { verse: v.id }))}">گفت‌وگو با این بیت</a></div></article>`).join("") : '<p class="panel studio-box">بیتی با این عبارت پیدا نشد. یک واژهٔ کلیدی یا یکی از عبارت‌های پیشنهادی را امتحان کن.</p>'}
      ${results.length > shown.length ? `<a class="button secondary" href="${esc(route("search", { q, focus, limit: maxRows + 8 }))}">نمایش بیت‌های بیشتر</a>` : ""}</section>`
        : ""
    }
      ${relatedTopics.length ? `<section class="studio-results"><h2>عنوان‌های مرتبط در متن کتاب</h2>${relatedTopics.map((t) => `<div class="panel studio-related"><a href="${esc(route("library", { topic: t.id }))}"><strong>${esc(t.title)}</strong></a></div>`).join("")}</section>` : ""}`
  );
}

function picker(ctx, mode, v) {
  const topics = index(ctx).topics;
  const groups = new Map();
  for (const verse of ctx.verses) {
    if (!groups.has(verse.topicId)) groups.set(verse.topicId, []);
    groups.get(verse.topicId).push(verse);
  }
  return `<label class="studio-field" for="pick-${mode}">${mode === "rewrite" ? "بیتِ کارگاه" : "بیتِ تو"}<select id="pick-${mode}" data-picker="${mode}">${[...groups].map(([id, vs]) => `<optgroup label="${ctx.esc(topics.get(id)?.title || "")}">${vs.map((row) => `<option ${v?.id === row.id ? "selected" : ""} value="${ctx.esc(row.id)}">${ctx.esc(row.a)}</option>`).join("")}</optgroup>`).join("")}</select></label>`;
}

function initialVerse(ctx, mode) {
  const canon = index(ctx).canon;
  const startingId = mode === "rewrite" ? "v276-3" : "v282-3";
  return (
    canon.get(ctx.params.get("verse")) || canon.get(startingId) || ctx.verses[0]
  );
}

function rewriteView(ctx) {
  const v = initialVerse(ctx, "rewrite");
  if (!v)
    return hero("بازآفرینی بیت", "هنوز بیتی برای بازآفرینی آماده نشده است.");
  return (
    hero(
      "بازآفرینی بیت",
      "تصویر بیت را عوض کن و همان معنا را با واژه‌های خودت بساز.",
    ) +
    `
    <div class="panel studio-box studio-compose">${picker(ctx, "rewrite", v)}${quote(ctx, v)}
    <form class="studio-form" data-studio="rewrite"><label class="studio-field">بازآفرینی تو<textarea name="text" rows="3" minlength="3" maxlength="480" placeholder="این معنا در دنیای تو چه شکلی دارد؟" required></textarea></label>
    <label class="studio-field">نام نمایشی (دلخواه)<input name="author" maxlength="40" autocomplete="nickname"></label>
    <div class="studio-actions"><button class="button" type="submit">انتشار در کنار این بیت</button><span class="studio-hint">بازآفرینی منتشرشده برای خوانندگان این بیت دیده می‌شود.</span></div>
    <p class="studio-status" role="status" data-status></p></form></div>
    <section class="studio-results"><div class="studio-section-line"><h2>بازآفرینی‌های خوانندگان</h2><button data-refresh class="button secondary" type="button">تازه‌سازی</button></div><div data-gallery aria-live="polite">در حال خواندن…</div></section>
    <details class="panel studio-box studio-recent"><summary>تازه‌ترین بازآفرینی‌ها از همهٔ بیت‌ها</summary><div data-recent aria-live="polite"></div></details>`
  );
}

function dialogueView(ctx) {
  const shared = ctx.params.get("id");
  const v = initialVerse(ctx, "dialogue");
  if (!v)
    return hero(
      "با یک بیت جوابم بده",
      "هنوز بیتی برای گفت‌وگو آماده نشده است.",
    );
  return (
    hero(
      "با یک بیت جوابم بده",
      "یک بیت از کتاب انتخاب کن. دوستت با باز کردن پیوند می‌تواند با بیت دیگری جوابت را بدهد.",
    ) +
    `
  ${shared ? `<section class="studio-thread"><div class="studio-section-line"><h2>گفت‌وگوی شعری</h2><button class="button secondary" data-refresh type="button">تازه‌سازی</button></div><div data-thread aria-live="polite">در حال خواندن…</div></section>` : ""}
  <section class="panel studio-box studio-compose" data-composer ${shared ? "hidden" : ""}>
  ${picker(ctx, "dialogue", v)}<div data-preview>${quote(ctx, v)}</div>
  <div class="studio-actions"><button class="button" type="button" data-send>${shared ? "افزودن پاسخ به گفت‌وگو" : "ساخت گفت‌وگو با این بیت"}</button>
  ${shared ? '<button type="button" class="button secondary" data-share>اشتراک پیوند گفت‌وگو</button>' : ""}</div>
  </section><p class="studio-status" data-status role="status"></p>`
  );
}

export function studioView(mode, ctx) {
  if (mode === "search") return searchView(ctx);
  if (mode === "rewrite") return rewriteView(ctx);
  return dialogueView(ctx);
}

function renderEntry(ctx, entry, featured = false) {
  const { esc } = ctx;
  return `<article class="panel studio-entry ${featured ? "studio-featured" : ""}">
    <header><strong>${esc(entry.author || "یک خواننده")}</strong>${featured ? "<span>بازآفرینیِ پیوند</span>" : ""}</header>
    <p dir="auto">${esc(entry.text)}</p><button type="button" class="studio-textbutton" data-entry="${esc(String(entry.id))}">اشتراک این بازآفرینی</button>
  </article>`;
}

function bindRewrite(ctx, root) {
  const v = initialVerse(ctx, "rewrite");
  const gallery = root.querySelector("[data-gallery]");
  if (!gallery || !v) return;
  const form = root.querySelector('[data-studio="rewrite"]');
  const status = form.querySelector("[data-status]");
  const pickerEl = root.querySelector("[data-picker]");
  pickerEl.onchange = () => ctx.go(route("rewrite", { verse: pickerEl.value }));
  const entryParam = ctx.params.get("entry");
  let items = [];
  let featured;
  let more = false;
  let sequence = 0;
  let busy = false;

  async function load(append = false) {
    if (append && (busy || !items.length)) return;
    const current = ++sequence;
    busy = true;
    const tail = gallery.querySelector("[data-more]");
    if (tail) tail.disabled = true;
    try {
      const before = append
        ? "&before=" + encodeURIComponent(items.at(-1).id)
        : "";
      const data = await api(
        "rewrites?verse=" + encodeURIComponent(v.id) + before,
      );
      if (!append && entryParam) {
        try {
          const pinned = await api(
            "rewrites/" + encodeURIComponent(entryParam),
          );
          if (pinned.verseId === v.id && current === sequence)
            featured = pinned;
        } catch (err) {
          if (current === sequence) status.textContent = errorText(err);
        }
      }
      if (current !== sequence || !gallery.isConnected) return;
      items = append ? items.concat(data.entries) : data.entries;
      more = data.more;
      const cards = featured
        ? [
            renderEntry(ctx, featured, true),
            ...items
              .filter((x) => x.id !== featured.id)
              .map((x) => renderEntry(ctx, x)),
          ]
        : items.map((x) => renderEntry(ctx, x));
      gallery.innerHTML =
        (cards.length
          ? cards.join("")
          : '<p class="studio-empty">این بیت هنوز بازآفرینی منتشرشده‌ای ندارد. تو می‌توانی اولین تصویر را بسازی.</p>') +
        (more
          ? '<button class="button secondary" data-more type="button">بازآفرینی‌های قدیمی‌تر</button>'
          : "");
    } catch (err) {
      if (current !== sequence || !gallery.isConnected) return;
      if (!items.length) gallery.textContent = errorText(err);
      else status.textContent = errorText(err);
      if (tail) tail.disabled = false;
    } finally {
      if (current === sequence) busy = false;
    }
  }
  gallery.onclick = async (e) => {
    const shareBtn = e.target.closest("button[data-entry]");
    if (shareBtn) {
      try {
        await ctx.share(
          route("rewrite", { verse: v.id, entry: shareBtn.dataset.entry }),
          "بازآفرینی یک بیت",
        );
      } catch (err) {
        if (err.name !== "AbortError") status.textContent = errorText(err);
      }
    }
    if (e.target.closest("button[data-more]")) await load(true);
  };
  root.querySelector("[data-refresh]").onclick = () => load();
  const recent = root.querySelector(".studio-recent");
  const recentList = recent.querySelector("[data-recent]");
  async function recentEntries() {
    recentList.textContent = "در حال خواندن…";
    try {
      const data = await api("rewrites?recent=1");
      if (!recent.isConnected) return;
      recentList.innerHTML =
        data.entries
          .map((e) => {
            const verse = index(ctx).canon.get(e.verseId);
            if (!verse) return "";
            return `<article class="studio-recent-entry"><a href="${ctx.esc(route("rewrite", { verse: verse.id, entry: e.id }))}">${ctx.esc(verse.a)}</a><p dir="auto">${ctx.esc(e.text)}</p><small>${ctx.esc(e.author || "یک خواننده")}</small></article>`;
          })
          .join("") || "<p>هنوز بازآفرینی‌ای منتشر نشده است.</p>";
    } catch (err) {
      recentList.textContent = errorText(err);
    }
  }
  recent.ontoggle = () => {
    if (recent.open) recentEntries();
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (btn.disabled) return;
    if (form.elements.text.value.trim().length < 3) {
      status.textContent = "دست‌کم سه نویسه بنویس.";
      return;
    }
    btn.disabled = true;
    status.textContent = "در حال انتشار…";
    try {
      await api("rewrites", {
        verseId: v.id,
        text: form.elements.text.value,
        author: form.elements.author.value,
      });
      if (!form.isConnected) return;
      form.elements.text.value = "";
      status.textContent = "بازآفرینی تو منتشر شد.";
      await load();
      if (recent.open) await recentEntries();
    } catch (err) {
      status.textContent = errorText(err);
    } finally {
      btn.disabled = false;
    }
  };
  load();
}

function bindDialogue(ctx, root) {
  const composer = root.querySelector("[data-composer]");
  if (!composer) return;
  const id = ctx.params.get("id");
  const canon = index(ctx).canon;
  const pickerEl = composer.querySelector("[data-picker]");
  const send = composer.querySelector("[data-send]");
  const preview = composer.querySelector("[data-preview]");
  const status = root.querySelector("[data-status]");
  const thread = root.querySelector("[data-thread]");
  let convo = null;
  let posting = false;
  let serial = 0;
  function selection() {
    const v = canon.get(pickerEl.value);
    preview.innerHTML = v ? quote(ctx, v) : "";
    send.disabled =
      posting ||
      !v ||
      (id &&
        (!convo ||
          convo.messages.length >= 60 ||
          convo.messages.at(-1).verseId === v.id));
  }
  function draw(data) {
    const wasEmpty = !convo;
    convo = data;
    thread.innerHTML = `<ol class="studio-turns">${data.messages
      .map((m) => {
        const v = canon.get(m.verseId);
        return v
          ? `<li class="panel studio-turn"><div class="studio-turn-label">${m.seq === 1 ? "بیت آغاز" : "پاسخ " + ctx.fa(m.seq - 1)}</div>${quote(ctx, v)}</li>`
          : "";
      })
      .join("")}</ol>`;
    composer.hidden = false;
    if (wasEmpty && pickerEl.value === data.messages.at(-1).verseId) {
      const next = ctx.verses.find((v) => v.id !== pickerEl.value);
      if (next) pickerEl.value = next.id;
    }
    selection();
    if (data.messages.length >= 60)
      status.textContent = "این گفت‌وگو با شصت بیت کامل شد.";
  }
  async function load() {
    const request = ++serial;
    try {
      const data = await api("dialogues/" + encodeURIComponent(id));
      if (request !== serial || !composer.isConnected) return;
      draw(data);
    } catch (err) {
      if (request !== serial || !composer.isConnected) return;
      if (!convo) thread.textContent = errorText(err);
      else status.textContent = errorText(err);
    }
  }
  pickerEl.onchange = selection;
  root.querySelector("[data-refresh]")?.addEventListener("click", load);
  root.querySelector("[data-share]")?.addEventListener("click", async () => {
    try {
      await ctx.share(route("dialogue", { id }), "با یک بیت جوابم بده");
    } catch (err) {
      if (err.name !== "AbortError") status.textContent = errorText(err);
    }
  });
  send.onclick = async () => {
    if (posting || send.disabled) return;
    posting = true;
    selection();
    pickerEl.disabled = true;
    status.textContent = "در حال ثبت بیت…";
    try {
      if (id) {
        ++serial;
        const data = await api("dialogues/" + encodeURIComponent(id), {
          verseId: pickerEl.value,
          after: convo.messages.at(-1).seq,
        });
        if (!composer.isConnected) return;
        ++serial;
        draw(data);
        status.textContent = "پاسخ به گفت‌وگو اضافه شد.";
      } else {
        const data = await api("dialogues", { verseId: pickerEl.value });
        if (composer.isConnected) ctx.go(route("dialogue", { id: data.id }));
      }
    } catch (err) {
      if (!composer.isConnected) return;
      if (err.status === 409 && id) await load();
      status.textContent = errorText(err);
    } finally {
      posting = false;
      pickerEl.disabled = false;
      selection();
    }
  };
  if (id) load();
  else selection();
}

export function bindStudio(mode, ctx, root) {
  if (mode === "search") {
    const form = root.querySelector('[data-studio="search"]');
    if (!form) return;
    form.onsubmit = (e) => {
      e.preventDefault();
      const value = form.elements.q.value.trim();
      if (value) ctx.go(route("search", { q: value }));
    };
  } else if (mode === "rewrite") bindRewrite(ctx, root);
  else if (mode === "dialogue") bindDialogue(ctx, root);
}
