const modes = {
  paths: [
    "مسیرهای معنا",
    "یک اندیشه را انتخاب کن و ببین شاعران از آن به چه نتیجه‌هایی می‌رسند.",
  ],
  bridge: [
    "بیتِ پل",
    "دو سرِ مسیر را بخوان. کدام بیت از یک سو به بیت نخست و از سوی دیگر به بیت پایانی می‌رسد؟",
  ],
  evidence: [
    "شاهدِ بیت",
    "برداشتت را انتخاب کن و سپس عبارتی را پیدا کن که دلیل این برداشت است.",
  ],
  reading: [
    "کارگاه بیت‌خوانی",
    "با خوانش واژه‌ها، مکث‌ها و ترتیب جمله، معنای بیت را روشن کن.",
  ],
};

function route(mode, values = {}) {
  const search = new URLSearchParams(values).toString();
  return "#/" + mode + (search ? "?" + search : "");
}

function verse(id, ctx, label = "") {
  const card = ctx.practice.cards[id];
  return `<figure class="practice-verse">
    ${label ? `<figcaption>${ctx.esc(label)}</figcaption>` : ""}
    <blockquote><span>${ctx.esc(card.a)}</span><span>${ctx.esc(card.b)}</span></blockquote>
    ${card.poet ? `<div class="practice-credit">${ctx.esc(card.poet)}</div>` : ""}
  </figure>`;
}

function pageHeader(mode) {
  return `<header class="practice-heading"><h1 class="page-title">${modes[mode][0]}</h1><p>${modes[mode][1]}</p></header>`;
}

function itemNav(mode, list, current, ctx) {
  return (
    `<nav class="practice-index" aria-label="انتخاب ${modes[mode][0]}">` +
    list
      .map(
        (item) =>
          `<a href="${route(mode, { id: item.id })}" ${item.id === current.id ? 'aria-current="page"' : ""}>${ctx.esc(item.title)}</a>`,
      )
      .join("") +
    "</nav>"
  );
}

function offsetItem(mode, list, current) {
  const index = list.indexOf(current);
  const next = list[(index + 1) % list.length];
  return `<a class="button secondary" href="${route(mode, { id: next.id })}">${index === list.length - 1 ? "بازگشت به نخستین تمرین" : "تمرین بعدی"} <span aria-hidden="true">←</span></a>`;
}

function pathView(ctx, current) {
  const branches = current.branches;
  const value = ctx.params.get("branch");
  const index = branches.findIndex((_, i) => String(i) === value);
  const list = branches
    .map(
      (item, i) =>
        `<a class="practice-branch" ${index === i ? 'aria-current="true"' : ""} href="${route("paths", { id: current.id, branch: i })}">${ctx.esc(item.title)} <span aria-hidden="true">←</span></a>`,
    )
    .join("");
  return `<section class="panel practice-panel">
    <h2>${ctx.esc(current.title)}</h2>${verse(current.anchor, ctx)}
    <h3>از این فکر به کجا می‌رسیم؟</h3><nav class="practice-branches" aria-label="شاخه‌های این اندیشه">${list}</nav>
    ${index < 0 ? "" : `<div class="practice-result"><h3>${ctx.esc(branches[index].title)}</h3>${verse(branches[index].card, ctx)}<p>${ctx.esc(branches[index].why)}</p></div>`}
  </section>`;
}

export function validChain(raw, bank) {
  if (!raw || raw.length > 512) return [];
  const ids = raw.split(".");
  if (
    ids.length > Object.keys(bank.cards).length ||
    ids.some((id) => !Object.hasOwn(bank.cards, id)) ||
    new Set(ids).size !== ids.length
  )
    return [];
  const connected = (a, b) =>
    bank.connections.some(
      ([from, to]) => (from === a && to === b) || (from === b && to === a),
    );
  if (!bank.connections.some(([a, b]) => a === ids[0] || b === ids[0]))
    return [];
  return ids.every((id, i) => i === 0 || connected(ids[i - 1], id)) ? ids : [];
}

function neighbors(id, bank) {
  return bank.connections
    .filter(([a, b]) => a === id || b === id)
    .map(([a, b, relation]) => ({ id: a === id ? b : a, relation }));
}

function chainView(ctx, chain) {
  const bank = ctx.practice;
  const latest = chain.at(-1);
  const next = neighbors(latest, bank).filter(
    (item) => !chain.includes(item.id),
  );
  const lines = chain
    .map((id, i) => {
      const relation = i
        ? neighbors(chain[i - 1], bank).find((item) => item.id === id).relation
        : "بیتِ آغاز";
      return `<li><div class="practice-link-label">${ctx.fa(i + 1)} · ${ctx.esc(relation)}</div>${verse(id, ctx)}</li>`;
    })
    .join("");
  const extensions = next
    .map((item) => {
      const card = bank.cards[item.id];
      return `<a class="practice-extension" href="${route("bridge", { chain: [...chain, item.id].join(".") })}"><strong>${ctx.esc(item.relation)}</strong><span>${ctx.esc(card.a)} / ${ctx.esc(card.b)}</span></a>`;
    })
    .join("");
  return `<header class="practice-heading"><h1 class="page-title">زنجیرهٔ بیت‌ها</h1><p>هر نوبت یک بیتِ هم‌پیوند اضافه کن. با فرستادن پیوند، نوبت را به دوستت بسپار.</p></header>
    <section class="panel practice-panel"><ol class="practice-chain">${lines}</ol>
    <h2>${next.length ? "نوبتِ بیت بعدی" : "این مسیر کامل شد"}</h2>
    <div class="practice-branches">${extensions}</div>
    <div class="practice-actions"><button class="button" type="button" data-share-chain>فرستادن زنجیره</button>
    <a href="#/bridge" class="button secondary">بازگشت به بیتِ پل</a></div><p class="practice-message" data-share-status role="status"></p></section>`;
}

function verseOptions(ids, name, ctx) {
  return ids
    .map((id, i) => {
      const candidate = ctx.practice.cards[id];
      return `<button class="practice-option" type="button" data-${name}="${i}"><span class="practice-option-number">${ctx.fa(i + 1)}</span><span>${ctx.esc(candidate.a)}<br>${ctx.esc(candidate.b)}</span></button>`;
    })
    .join("");
}

function bridgeInitial(item, ctx) {
  return `<section class="panel practice-panel"><div class="practice-duo">${verse(item.start, ctx, "بیتِ آغاز")}${verse(item.end, ctx, "بیتِ پایان")}</div>
    <h2>کدام بیت این دو را به هم وصل می‌کند؟</h2>
    <div class="choices practice-options">${verseOptions(item.options, "answer", ctx)}</div>
    <div class="practice-message" role="status" data-feedback></div><div data-complete></div>
    <div class="practice-actions"><a href="${route("bridge", { chain: item.start })}" class="button secondary">ساخت زنجیرهٔ دونفره</a></div></section>`;
}

function answerButtons(options, ctx, name) {
  return options
    .map(
      (text, i) =>
        `<button class="practice-option" type="button" data-${name}="${i}"><span class="practice-option-number">${ctx.fa(i + 1)}</span><span>${ctx.esc(text)}</span></button>`,
    )
    .join("");
}

function quizInitial(mode, item, ctx) {
  const ordering = item.kind === "order";
  const choices = ordering ? "" : answerButtons(item.options, ctx, "answer");
  return `<section class="panel practice-panel">${verse(item.card, ctx)}
    <h2>${ctx.esc(item.q)}</h2>
    ${ordering ? "<div data-order></div>" : `<div class="choices practice-options" data-choices>${choices}</div>`}
    <div class="practice-message" data-feedback role="status"></div><div data-complete></div>
  </section>`;
}

function currentItem(mode, ctx) {
  const list = ctx.practice[mode];
  return list.find((item) => item.id === ctx.params.get("id")) ?? list[0];
}

export function practiceView(mode, ctx) {
  if (!(mode in modes)) return "";
  const chain =
    mode === "bridge" && validChain(ctx.params.get("chain"), ctx.practice);
  if (chain && chain.length) return chainView(ctx, chain);
  const list = ctx.practice[mode];
  const current = currentItem(mode, ctx);
  const content =
    mode === "paths"
      ? pathView(ctx, current)
      : mode === "bridge"
        ? bridgeInitial(current, ctx)
        : quizInitial(mode, current, ctx);
  return `<div class="practice-page">${pageHeader(mode)}${itemNav(mode, list, current, ctx)}${content}</div>`;
}

function bindQuiz(mode, ctx, root) {
  const item = currentItem(mode, ctx);
  const feedback = root.querySelector("[data-feedback]");
  const complete = root.querySelector("[data-complete]");
  const notice = (message, good) => {
    feedback.textContent = message;
    feedback.dataset.tone = good ? "right" : "retry";
  };
  const solved = () => {
    notice(item.why, true);
    complete.innerHTML = `<div class="practice-actions">${offsetItem(mode, ctx.practice[mode], item)}</div>`;
  };
  if (item.kind === "order") {
    const container = root.querySelector("[data-order]");
    const order = [];
    const offered = [2, 0, 3, 1];
    const render = () => {
      container.innerHTML = `<div class="practice-built" aria-live="polite">${order.length ? order.map((i) => ctx.esc(item.pieces[i])).join(" ") : "جملهٔ شما اینجا شکل می‌گیرد."}</div>
      <div class="practice-pieces">${offered.map((i) => `<button type="button" class="practice-piece" data-part="${i}" ${order.includes(i) ? "disabled" : ""}>${ctx.esc(item.pieces[i])}</button>`).join("")}</div>
      <div class="practice-actions"><button type="button" class="button" data-check ${order.length === item.pieces.length ? "" : "disabled"}>بررسی ترتیب</button><button type="button" class="button secondary" data-undo ${order.length ? "" : "disabled"}>برداشتن آخرین عبارت</button></div>`;
    };
    render();
    container.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button || button.disabled) return;
      if (button.hasAttribute("data-check")) {
        if (order.every((value, i) => value === i)) {
          solved();
          container
            .querySelectorAll("button")
            .forEach((b) => (b.disabled = true));
          complete.querySelector("a")?.focus({ preventScroll: true });
        } else {
          notice(
            "هنوز عبارت‌ها به ترتیب نثر کتاب کنار هم ننشسته‌اند. نخست منادا را بیاور و فعل را در پایان بگذار.",
            false,
          );
        }
        return;
      }
      if (button.hasAttribute("data-part"))
        order.push(Number(button.dataset.part));
      if (button.hasAttribute("data-undo")) order.pop();
      feedback.textContent = "";
      render();
      (
        container.querySelector("[data-part]:not(:disabled)") ??
        container.querySelector("[data-check]")
      )?.focus({ preventScroll: true });
    });
    return;
  }
  let stage = "answer";
  root.querySelector(".practice-panel").addEventListener("click", (event) => {
    const matchButton = event.target.closest("[data-match]");
    if (matchButton && !matchButton.disabled) {
      const match = item.match;
      const correct =
        match.options[Number(matchButton.dataset.match)] === match.answer;
      const status = complete.querySelector("[data-match-feedback]");
      matchButton.disabled = true;
      matchButton.dataset.tone = status.dataset.tone = correct
        ? "right"
        : "retry";
      matchButton.setAttribute("aria-pressed", "true");
      status.textContent = correct ? match.why + " " + match.near : match.near;
      if (correct)
        complete
          .querySelectorAll("[data-match]")
          .forEach((option) => (option.disabled = true));
      return;
    }
    const button = event.target.closest("[data-answer],[data-witness]");
    if (!button || button.disabled || !button.hasAttribute("data-" + stage))
      return;
    const index = Number(button.getAttribute("data-" + stage));
    const correct =
      stage === "witness"
        ? index === item.witness
        : mode === "bridge"
          ? item.options[index] === item.answer
          : index === item.answer;
    if (!correct) {
      button.dataset.tone = "retry";
      button.setAttribute("aria-pressed", "true");
      button.disabled = true;
      notice(
        stage === "witness"
          ? "این عبارت به تنهایی شاهد دقیقِ این برداشت نیست. دوباره به بیت نگاه کن."
          : mode === "bridge"
            ? "این بیت هر دو سرِ مسیر را به هم وصل نمی‌کند. پیوندش را با هر دو بیت بسنج."
            : "یک بار دیگر هر دو مصراع را کنار هم بخوان و گزینهٔ دیگری را امتحان کن.",
        false,
      );
      return;
    }
    button.dataset.tone = "right";
    button.setAttribute("aria-pressed", "true");
    for (const option of root.querySelectorAll("[data-" + stage + "]"))
      option.disabled = true;
    if (mode === "evidence" && stage === "answer") {
      stage = "witness";
      notice("برداشت درست است. حالا شاهدِ آن را از بیت انتخاب کن.", true);
      complete.innerHTML = `<h3 tabindex="-1">کدام عبارت شاهدِ این برداشت است؟</h3>
        <div class="choices practice-options">${answerButtons(item.parts, ctx, "witness")}</div>`;
      complete.querySelector("h3").focus({ preventScroll: true });
    } else if (mode === "bridge") {
      notice("پل را پیدا کردی.", true);
      complete.innerHTML = `<div class="practice-result">${verse(item.answer, ctx, "بیتِ پل")}<p>${ctx.esc(item.left)}</p><p>${ctx.esc(item.right)}</p></div>
      <div class="practice-actions">${offsetItem(mode, ctx.practice[mode], item)}
      <a class="button" href="${route("bridge", { chain: [item.start, item.answer, item.end].join(".") })}">ادامهٔ همین زنجیره</a></div>`;
    } else {
      if (stage === "witness") {
        // Attach the action after the witness choices so the selected evidence stays visible.
        notice(item.why, true);
        complete.insertAdjacentHTML(
          "beforeend",
          `<details class="practice-followup">
          <summary>حالا بیتِ هم‌مضمون را پیدا کن</summary>
          <p>کدام بیت به همان برداشت نزدیک‌تر است؟</p>
          <div class="choices practice-options">${verseOptions(item.match.options, "match", ctx)}</div>
          <p class="practice-message" role="status" data-match-feedback></p></details>
          <div class="practice-actions">${offsetItem(mode, ctx.practice[mode], item)}</div>`,
        );
      } else solved();
    }
  });
}

export function bindPractice(mode, ctx, root) {
  const share = root.querySelector("[data-share-chain]");
  if (share) {
    share.addEventListener("click", async () => {
      const chain = validChain(ctx.params.get("chain"), ctx.practice);
      const status = root.querySelector("[data-share-status]");
      try {
        await ctx.share(
          route("bridge", { chain: chain.join(".") }),
          "زنجیرهٔ بیت‌ها",
        );
      } catch (err) {
        if (err?.name !== "AbortError")
          status.textContent = "می‌توانی نشانی این صفحه را کپی کنی و بفرستی.";
      }
    });
  } else if (["reading", "evidence", "bridge"].includes(mode))
    bindQuiz(mode, ctx, root);
}
