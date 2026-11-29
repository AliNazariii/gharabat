import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findVerses, searchView } from "../public/js/search.js";

const readData = (file) =>
  JSON.parse(
    readFileSync(
      new URL("../public/data/" + file + ".json", import.meta.url),
      "utf8",
    ),
  );
const ctx = {
  book: readData("book"),
  verses: readData("verses"),
  esc: (s) => String(s).replaceAll("<", "&lt;").replaceAll('"', "&quot;"),
  params: new URLSearchParams(),
};

test("colloquial queries retrieve verses and can change conceptual direction", () => {
  assert.equal(findVerses(ctx, "زیر بار منت کسی نرم")[0].verse.id, "v283-6");
  assert.equal(findVerses(ctx, "محنت / منت")[0].verse.id, "v283-6");
  assert.equal(
    findVerses(ctx, "هیچی موندنی نیست")[0].verse.topicId,
    "didactic-26",
  );
  assert.equal(findVerses(ctx, "به کم راضیم")[0].verse.topicId, "didactic-15");
  assert.ok(
    findVerses(ctx, "زیر بار منت کسی نرم", "didactic-15").every(
      (r) => r.verse.topicId === "didactic-15",
    ),
  );
  assert.deepEqual(findVerses(ctx, "quasar"), []);
  const view = searchView({
    ...ctx,
    params: new URLSearchParams({ q: "مرگ گریزی" }),
  });
  assert.match(view, /#\/library\?topic=didactic-51/);
  assert.ok(
    !searchView({
      ...ctx,
      params: new URLSearchParams({ q: "<script>alert()/" }),
    }).includes("<script>"),
  );
});
