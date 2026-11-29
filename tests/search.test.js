import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { searchBook, searchForm, searchView } from "../public/js/search.js";
import { libraryView } from "../public/js/library.js";

const book = JSON.parse(readFileSync(new URL("../public/data/book.json", import.meta.url)));
const topicIndex = new Map(book.sections.flatMap(s => s.topics.map(t => [t.id, { s, t }])));
test("Persian query forms match Arabic letters, half-spaces, vowels, and digit forms", () => {
  assert.equal(searchForm("مِي‌رَوَد كِتاب ۴"),searchForm("می رود کتاب 4"));
  assert.equal(searchForm("آفتاب"),searchForm("افتاب"));
});
test("every book entry can be retrieved from text at its end", () => {
  for (const [id, { s, t }] of topicIndex) {
    // Probe the end of each entry, including bulky packs and appendices.
    const last = t.text.split(/\n\s*\n/).filter(p=>searchForm(p)).at(-1);
    const needle = searchForm(last).split(" ").slice(-6).join(" ");
    assert.ok(searchBook(book, needle, s.id).some(hit=>hit.row.topic.id===id), id);
  }
});
test("result links land on the corresponding passage in the continuous library article", () => {
  const params = new URLSearchParams({ q:"آستین کوتاه", section:"mystic" });
  const result = searchView({ book, params });
  const href = result.match(/href="(#\/library\?topic=mystic-22&amp;line=\d+)"/);
  assert.ok(href);
  const libParams = new URLSearchParams(href[1].split("?")[1].replaceAll("&amp;", "&"));
  const html = libraryView({book, topicIndex, params:libParams});
  assert.match(html, /<mark id="reader-location">[^<]*آستین کوتاه/);
});
test("large result lists are paginated, and query text is escaped", () => {
  const ctx={ book, params:new URLSearchParams({q:"عشق"}) };
  assert.ok(searchBook(book,"عشق").length>100);
  const first = searchView(ctx);
  ctx.params.set("page",2);
  assert.notEqual(searchView(ctx),first);
  assert.match(first,/page=2/);
  const unsafe=searchView({book,params:new URLSearchParams({q:"<script>"})});
  assert.doesNotMatch(unsafe,/<script>/);
});
