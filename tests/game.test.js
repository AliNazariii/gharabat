import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const data = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url), "utf8"));
const book = data("book");
const game = data("game");
const byId = new Map(game.questions.map(question => [question.id, question]));
const topics = new Map(book.sections.flatMap(section => section.topics.map(topic => [topic.id, topic])));

test("every numbered item has a source question and the corresponding author analysis", () => {
  assert.equal(byId.size, 505);
  assert.equal(game.groups.length, 36);
  const expected = { words: 13, sentences: 20, keywords: 52, love: 50, mystic: 50, didactic: 50 };
  for (const group of game.groups) {
    const items = game.questions.filter(question => question.group === group.id);
    assert.equal(items.length, expected[group.id] ?? 9);
    for (const [index, question] of items.entries()) {
      assert.equal(question.number, index + 1);
      assert.equal(question.id, `${group.id}-${String(index + 1).padStart(2, "0")}`);
      assert.ok(question.stem.trim());
      assert.ok(question.analysis.trim());
      for (const field of ["question", "answer"]) {
        const lines = topics.get(group[`${field}Topic`]).text.split("\n");
        assert.ok(question[`${field}Line`] >= 1);
        assert.ok(question[`${field}EndLine`] >= question[`${field}Line`]);
        assert.ok(question[`${field}EndLine`] <= lines.length);
      }
      assert.ok(question.correct.length > 0);
      assert.ok(question.correct.every(option => Number.isInteger(option) && option >= 1 && option <= 4));
      if (question.playable) {
        assert.equal(question.options.length, 4, question.id);
        assert.equal(new Set(question.options).size, 4, question.id);
        assert.ok(question.options.every(option => option.trim()));
      } else {
        assert.ok(question.reason?.trim(), question.id);
      }
    }
  }
});

test("author-approved multiple answers and disputed exam keys are preserved", () => {
  assert.deepEqual(byId.get("keywords-32").correct, [1, 3]);
  assert.deepEqual(byId.get("keywords-38").correct, [2, 4]);
  for (const id of ["pack-28-03", "pack-28-04"]) {
    assert.deepEqual(byId.get(id).correct, [1, 4]);
    assert.equal(byId.get(id).playable, false);
  }
  const contradictory = byId.get("pack-29-02");
  assert.deepEqual(contradictory.printedKey, [2, 1]);
  assert.deepEqual(contradictory.analysisKey, [2, 3]);
  assert.equal(contradictory.playable, false);
  assert.equal(byId.get("pack-28-02").playable, false);
});

test("an omitted stem is restored and the reading exercises retain printed distinctions", () => {
  assert.match(byId.get("pack-01-07").stem, /تناسب مفهومی ندارد/);
  assert.equal(byId.get("pack-01-07").questionLine, 38);
  assert.match(byId.get("mystic-04").stem, /به‌جز/);
  assert.match(byId.get("words-02").options.join(" "), /[َُِ]/);
});
