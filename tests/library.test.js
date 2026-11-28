import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { libraryView } from "../public/js/library.js";
import { esc, fa } from "../public/js/ui.js";

const read = (name) =>
  JSON.parse(
    readFileSync(
      new URL("../public/data/" + name + ".json", import.meta.url),
      "utf8",
    ),
  );
const book = read("book"),
  verses = read("verses");
const topicIndex = new Map(
  book.sections.flatMap((s) => s.topics.map((t) => [t.id, { s, t }])),
);
const ctx = (query) => ({
  book,
  verses,
  topicIndex,
  params: new URLSearchParams(query),
  esc,
  fa,
});

test("all 206 numbered topics and 30 question and answer packs contain readable text", () => {
  const ranges = {
    words: 4,
    sentences: 19,
    keywords: 29,
    love: 51,
    mystic: 45,
    didactic: 58,
    "questions-pack": 30,
    "answers-pack": 30,
  };
  for (const [prefix, count] of Object.entries(ranges)) {
    for (let n = 1; n <= count; n++)
      assert.ok(topicIndex.has(prefix + "-" + String(n).padStart(2, "0")));
  }
  for (const { t } of topicIndex.values()) {
    assert.ok(t.pages.length, t.id);
    assert.ok(t.pages.every(part => part.text.trim()), t.id);
  }
});
test("appendix entries, verses and question packs resolve to their corresponding topics", () => {
  assert.deepEqual(
    [...new Set(book.references.map((r) => r.grade))],
    [10, 11, 12],
  );
  for (const r of book.references)
    for (const id of r.topicIds) assert.ok(topicIndex.has(id));
  assert.match(libraryView(ctx("section=appendix&grade=11")), /lookup-lesson/);
  assert.match(
    libraryView(ctx("topic=questions-pack-30")),
    /href="#\/library\?topic=answers-pack-30"/,
  );
  for (const v of verses) assert.ok(topicIndex.has(v.topicId));
});
