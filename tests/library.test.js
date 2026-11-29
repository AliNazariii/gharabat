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

test("Topic prose wraps to the reader width while verse, contents and question boundaries stay intact", () => {
  const intro = libraryView(ctx("topic=reading-intro"));
  assert.match(intro, /مرا- یا درواقع/);
  assert.match(intro, /<p class="reader-prose">در این چند سال/);
  const dedication = libraryView(ctx("topic=front-part-1"));
  assert.match(dedication, /بر پاره‌سنگی<br>با انگشتانی/);
  const contents = libraryView(ctx("topic=contents-pages"));
  assert.match(contents, /درست‌خواندن واژه‌ها<br>توجه به کاربردهای/);
  const questions = libraryView(ctx("topic=questions-pack-01"));
  assert.match(questions, /ارتباط معنایی ندارد؟<br>۱\)/);
  assert.match(questions, /می‌شناس و ممات بی‌عشق می‌پاب»/);
  assert.match(libraryView(ctx("topic=appendix-part-1")), /<table><thead>/);
});

test("a topic reads as a single article and includes its full sequence of examples", () => {
  const html = libraryView(ctx("section=sentences&topic=sentences-01"));
  assert.equal((html.match(/<article\b/g) || []).length, 1);
  assert.doesNotMatch(html, /<img\b/);
  const article = html.match(
    /<article class="panel reader-text">([\s\S]+?)<\/article>/,
  )[1];
  const passages = [
    "گاهی برخی از اجزای جمله",
    "پس مصراع دوم",
    "اجزای مهم حذف‌شده",
    "ستایش خدا",
  ];
  let previous = -1;
  for (const passage of passages) {
    const index = article.indexOf(passage);
    assert.ok(index > previous, passage);
    previous = index;
  }
  assert.match(libraryView(ctx("topic=mystic-22")), /آستین کوتاه می‌پوشیدند/);
  assert.match(
    libraryView(ctx("topic=answers-pack-13")),
    /اگر نادان جایگاه دانا/,
  );
});

test("all 206 numbered topics and 30 question and answer packs contain continuous text", () => {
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
    assert.deepEqual(Object.keys(t).sort(), ["id", "text", "title"]);
    assert.ok(t.text.trim(), t.id);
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
