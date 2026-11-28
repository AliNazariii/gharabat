import test from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStudioApi } from "../server/studio.mjs";
import { findVerses, studioView } from "../public/js/studio.js";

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
  fa: String,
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
  const view = studioView("search", {
    ...ctx,
    params: new URLSearchParams({ q: "مرگ گریزی" }),
  });
  assert.match(view, /#\/library\?topic=didactic-51/);
  assert.ok(
    !studioView("search", {
      ...ctx,
      params: new URLSearchParams({ q: "<script>alert()/" }),
    }).includes("<script>"),
  );
});

async function request(api, method, url, body, headers = {}) {
  const req = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []);
  Object.assign(req, {
    method,
    url,
    headers: { host: "local", "content-type": "application/json", ...headers },
  });
  const result = {};
  const res = {
    writeHead(code) {
      result.status = code;
    },
    end(value) {
      result.payload = JSON.parse(value);
    },
  };
  const handled = await api(req, res, new URL(url, "http://local").pathname);
  return { ...result, handled };
}

test("public rewrites, private-by-link dialogues, conflict handling and persistence", async (t) => {
  const dataDir = mkdtempSync(join(tmpdir(), "gharabat-studio-"));
  const options = { dataDir, verseIds: ctx.verses.map((v) => v.id) };
  let api = createStudioApi(options);
  t.after(() => {
    api.close();
    rmSync(dataDir, { recursive: true, force: true });
  });
  const post = (url, body, headers) => request(api, "POST", url, body, headers);
  const get = (url) => request(api, "GET", url);
  assert.equal(
    (await post("/api/rewrites", { verseId: "imaginary", text: "test" }))
      .status,
    400,
  );
  assert.equal(
    (
      await post(
        "/api/rewrites",
        { verseId: "v283-6", text: "test" },
        { origin: "https://elsewhere.example" },
      )
    ).status,
    403,
  );
  const first = await post("/api/rewrites", {
    verseId: "v283-6",
    text: "تصویر دیگری از مناعت",
    author: "رویا",
  });
  assert.equal(first.status, 201);
  assert.equal(
    (await get("/api/rewrites/" + first.payload.id)).payload.text,
    "تصویر دیگری از مناعت",
  );
  assert.deepEqual((await get("/api/rewrites?verse=v283-6")).payload.entries, [
    first.payload,
  ]);
  assert.deepEqual((await get("/api/rewrites?recent=1")).payload.entries, [
    first.payload,
  ]);
  for (let i = 0; i < 10; i++)
    await post("/api/rewrites", {
      verseId: "v283-6",
      text: "بازآفرینی شماره " + i,
    });
  const page = (await get("/api/rewrites?verse=v283-6")).payload;
  assert.equal(page.entries.length, 10);
  assert.ok(page.more);
  assert.deepEqual(
    (await get("/api/rewrites?verse=v283-6&before=" + page.entries.at(-1).id))
      .payload.entries,
    [first.payload],
  );
  const convo = await post("/api/dialogues", { verseId: "v283-6" });
  const path = "/api/dialogues/" + convo.payload.id;
  assert.equal(convo.payload.messages[0].seq, 1);
  assert.equal((await post(path, { after: 1, verseId: "v283-6" })).status, 400);
  const concurrent = await Promise.all([
    post(path, { after: 1, verseId: "v276-3" }),
    post(path, { after: 1, verseId: "v282-1" }),
  ]);
  assert.deepEqual(concurrent.map((x) => x.status).sort(), [201, 409]);
  assert.equal((await get("/api/dialogues")).status, 405);
  api.close();
  api = createStudioApi(options);
  assert.equal((await get(path)).payload.messages.length, 2);
  assert.equal(
    (await get("/api/rewrites/" + first.payload.id)).payload.author,
    "رویا",
  );
});
