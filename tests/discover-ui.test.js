import assert from "node:assert/strict";
import test from "node:test";
import { discoverView } from "../public/js/discover.js";

const nodes = [
  {id:"topic", label:"مبحث کتاب", type:"topic"},
  ...["الف","ب","ج","د","ه","و"].map((label, i) => ({id:"v" + i, label:"بیت " + label, type:"verse"})),
];
const edges = nodes.slice(1, 6).map(n => ({from:"topic", to:n.id, label:"در شرح مفهوم آمده است",
  topicId:"topic", line:2, quote:"متن <شاهد>", kind:"occurrence"}));
const data = {nodes, edges, lives:[{id:"v0", occurrences:[
  {topicId:"topic", role:"در شرح مفهوم", line:2, quote:"بیت الف"},
  {topicId:"topic", role:"در پاسخ تحلیلی", line:4, quote:"بیت الف"}]}],
  unfold:[], cases:[], featured:["topic"]};
const topicIndex = new Map([["topic", {t:{title:"مبحث کتاب",text:"زمینهٔ اول\nبیت الف\nزمینهٔ دوم\nبیت الف"}}]]);
const view = query => discoverView({discover:data, topicIndex, params:new URLSearchParams(query)});

test("all graph neighbors are reachable without placing the whole graph on screen", () => {
  const first = view("node=topic");
  assert.equal((first.match(/data-edge="/g) || []).length, 4);
  assert.match(first, /page=1/);
  assert.match(first, /متن &lt;شاهد&gt;/);
  assert.match(first, /topic=topic&amp;line=2/);
  assert.match(view("node=topic&page=1"), /بیت ه/);
  assert.match(view("verse=v5"), /پیوند دیگری/);
});
test("paths distinguish a shared topic from an explicit semantic comparison", () => {
  assert.match(view("view=path&a=v0&b=v1"), /۲ پیوند میان این دو بیت/);
  assert.match(view("view=path&a=v0&b=v1&links=meaning"), /مسیری میان این دو بیت/);
  assert.match(view("view=path&a=v0&b=v5"), /مسیری میان این دو بیت/);
  assert.match(view("view=path&a=v0&b=v0"), /هر دو سر مسیر یک بیت است/);
});
test("a verse life links each separate occurrence and presents its local context", () => {
  const html = view("view=life&verse=v0");
  assert.match(html, /در شرح مفهوم/);
  assert.match(html, /در پاسخ تحلیلی/);
  assert.match(html, /زمینهٔ اول/);
  assert.match(html, /topic=topic&amp;line=4/);
});
