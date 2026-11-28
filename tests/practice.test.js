import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { practiceView, validChain } from "../public/js/practice.js";

const bank = JSON.parse(
  readFileSync(new URL("../public/data/practice.json", import.meta.url)),
);
function render(mode, params = "") {
  return practiceView(mode, {
    practice: bank,
    params: new URLSearchParams(params),
    fa: String,
    esc: (value) =>
      String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
  });
}

test("practice branches display both lines of their chosen verse", () => {
  for (const card of Object.values(bank.cards)) {
    assert.ok(card.a && card.b);
  }
  for (const path of bank.paths) {
    assert.ok(bank.cards[path.anchor]);
    for (let i = 0; i < path.branches.length; i++) {
      const branch = path.branches[i];
      const html = render("paths", `id=${path.id}&branch=${i}`);
      assert.match(html, /aria-current="true"/);
      assert.ok(html.includes(bank.cards[branch.card].a));
      assert.ok(html.includes(bank.cards[branch.card].b));
      assert.ok(branch.why);
    }
  }
});

test("each solved bridge forms a valid extendible chain", () => {
  for (const round of bank.bridge) {
    assert.ok(round.options.includes(round.answer));
    for (const id of round.options) assert.ok(bank.cards[id]);
    const ids = [round.start, round.answer, round.end];
    assert.deepEqual(validChain(ids.join("."), bank), ids);
    const html = render("bridge", "chain=" + ids.join("."));
    assert.match(html, /data-share-chain/);
    assert.match(html, /class="practice-extension"/);
  }
});

test("rejects invalid or fabricated chain fragments and falls back to a real exercise", () => {
  for (const raw of [
    "",
    "wheel.fake",
    "wheel.goodname",
    "wheel.moods.wheel",
    "constructor",
    "net",
    "x".repeat(600),
  ]) {
    assert.deepEqual(validChain(raw, bank), []);
    assert.match(render("bridge", "chain=" + raw), /data-answer="0"/);
  }
});

test("every evidence and reading task has an actionable prompt and its complete verse", () => {
  for (const mode of ["evidence", "reading"]) {
    for (const item of bank[mode]) {
      const html = render(mode, "id=" + item.id);
      assert.ok(html.includes(bank.cards[item.card].a));
      assert.ok(html.includes(bank.cards[item.card].b));
      if (item.kind === "order") {
        assert.match(html, /data-order/);
        assert.equal(item.pieces.length, 4);
      } else {
        assert.ok(item.options[item.answer]);
        assert.match(html, /data-answer="0"/);
      }
      assert.ok(item.why);
      if (mode === "evidence") assert.ok(item.parts[item.witness]);
    }
  }
});

test("each evidence round has one distinct same-meaning answer, an alternative verse and a teaching explanation", () => {
  for (const item of bank.evidence) {
    const { options, answer, why, near } = item.match;
    assert.equal(options.length, 2);
    assert.equal(new Set([item.card, ...options]).size, 3);
    assert.ok(options.includes(answer));
    assert.ok(options.every((id) => bank.cards[id]));
    assert.ok(why.length > 20 && near.length > 20);
  }
});
