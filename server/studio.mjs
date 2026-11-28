import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

function fail(status, message) {
  return Object.assign(new Error(message), { status });
}

function reply(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  if (req.headers.origin) {
    let originHost;
    try {
      originHost = new URL(req.headers.origin).host;
    } catch {
      /* Invalid origin */
    }
    if (originHost !== req.headers.host)
      throw fail(403, "این درخواست از نشانی برنامه نیست.");
  }
  if (
    req.headers["content-type"]?.split(";")[0].trim() !== "application/json"
  ) {
    throw fail(415, "درخواست باید با قالب JSON ارسال شود.");
  }
  if (Number(req.headers["content-length"]) > 8192)
    throw fail(413, "نوشته بیش از اندازه بلند است.");
  let bytes = 0;
  const chunks = [];
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 8192) throw fail(413, "نوشته بیش از اندازه بلند است.");
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (body && typeof body === "object" && !Array.isArray(body)) return body;
  } catch {
    /* Show a readable validation error */
  }
  throw fail(400, "قالب درخواست قابل خواندن نیست.");
}

function shortText(value, min, max, message) {
  if (typeof value !== "string") throw fail(400, message);
  const cleaned = value
    .normalize("NFC")
    .replace(
      /[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,
      "",
    )
    .trim();
  if (
    cleaned.length < min ||
    cleaned.length > max ||
    (min && !/[\p{L}\p{N}]/u.test(cleaned))
  )
    throw fail(400, message);
  return cleaned;
}

const dialogueId = () => randomBytes(16).toString("base64url");
const entryFields =
  "id, verse AS verseId, body AS text, author, created AS createdAt";

export function createStudioApi({ dataDir, verseIds }) {
  mkdirSync(dataDir, { recursive: true });
  const knownVerses = new Set(verseIds);
  const db = new DatabaseSync(join(dataDir, "studio.sqlite"));
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA busy_timeout=4000;
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS rewrites (
      id INTEGER PRIMARY KEY AUTOINCREMENT, verse TEXT NOT NULL, body TEXT NOT NULL,
      author TEXT NOT NULL DEFAULT '', created TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS rewrites_by_verse ON rewrites(verse, id DESC);
    CREATE TABLE IF NOT EXISTS dialogues (
      id TEXT PRIMARY KEY, created TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS turns (
      dialogue TEXT NOT NULL REFERENCES dialogues(id), seq INTEGER NOT NULL,
      verse TEXT NOT NULL, created TEXT NOT NULL, PRIMARY KEY (dialogue, seq)
    );
  `);
  function verseId(value) {
    if (typeof value !== "string" || !knownVerses.has(value))
      throw fail(400, "این بیت در گزیدهٔ کتاب پیدا نشد.");
    return value;
  }
  function turnList(id) {
    const messages = db
      .prepare(
        "SELECT seq, verse AS verseId, created AS createdAt FROM turns WHERE dialogue=? ORDER BY seq",
      )
      .all(id);
    if (!messages.length) throw fail(404, "گفت‌وگو پیدا نشد.");
    return { id, messages };
  }
  function inTransaction(work) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = work();
      db.exec("COMMIT");
      return result;
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }
  function method(req, allowed) {
    if (!allowed.includes(req.method))
      throw fail(405, "این روش درخواست پشتیبانی نمی‌شود.");
  }
  const handler = async (req, res, pathname) => {
    const route = /^\/api\/(rewrites|dialogues)(?:\/([^/]+))?$/.exec(pathname);
    if (!route) return false;
    try {
      const [, resource, id] = route;
      const query = new URL(req.url, "http://local").searchParams;
      if (resource === "rewrites") {
        if (id) {
          method(req, ["GET"]);
          if (!/^\d{1,15}$/.test(id)) throw fail(404, "بازآفرینی پیدا نشد.");
          const entry = db
            .prepare(`SELECT ${entryFields} FROM rewrites WHERE id=?`)
            .get(Number(id));
          if (!entry) throw fail(404, "بازآفرینی پیدا نشد.");
          reply(res, 200, entry);
        } else if (req.method === "GET") {
          if (query.get("recent") === "1") {
            const entries = db
              .prepare(
                `SELECT ${entryFields} FROM rewrites ORDER BY id DESC LIMIT 10`,
              )
              .all();
            reply(res, 200, { entries });
            return true;
          }
          const verse = verseId(query.get("verse"));
          const cursor = query.get("before");
          if (cursor !== null && !/^[1-9]\d{0,14}$/.test(cursor))
            throw fail(400, "نشانی صفحه معتبر نیست.");
          const items = db
            .prepare(
              `SELECT ${entryFields} FROM rewrites WHERE verse=? AND id < ? ORDER BY id DESC LIMIT 11`,
            )
            .all(verse, cursor ? Number(cursor) : Number.MAX_SAFE_INTEGER);
          reply(res, 200, {
            entries: items.slice(0, 10),
            more: items.length > 10,
          });
        } else {
          method(req, ["POST"]);
          const body = await readBody(req);
          const verse = verseId(body.verseId);
          const value = shortText(
            body.text,
            3,
            480,
            "بازآفرینی باید بین ۳ و ۴۸۰ نویسه باشد.",
          );
          const author = shortText(
            body.author ?? "",
            0,
            40,
            "نام نمایشی باید حداکثر ۴۰ نویسه باشد.",
          );
          const created = new Date().toISOString();
          const result = db
            .prepare(
              "INSERT INTO rewrites(verse,body,author,created) VALUES (?,?,?,?)",
            )
            .run(verse, value, author, created);
          reply(res, 201, {
            id: Number(result.lastInsertRowid),
            verseId: verse,
            text: value,
            author,
            createdAt: created,
          });
        }
      } else if (!id) {
        method(req, ["POST"]);
        const body = await readBody(req);
        const verse = verseId(body.verseId);
        const key = dialogueId();
        const created = new Date().toISOString();
        inTransaction(() => {
          db.prepare("INSERT INTO dialogues(id,created) VALUES (?,?)").run(
            key,
            created,
          );
          db.prepare(
            "INSERT INTO turns(dialogue,seq,verse,created) VALUES (?,?,?,?)",
          ).run(key, 1, verse, created);
        });
        reply(res, 201, turnList(key));
      } else {
        if (!/^[\w-]{22}$/.test(id)) throw fail(404, "گفت‌وگو پیدا نشد.");
        method(req, ["GET", "POST"]);
        if (req.method === "POST") {
          const body = await readBody(req);
          const verse = verseId(body.verseId);
          if (!Number.isSafeInteger(body.after) || body.after < 1)
            throw fail(400, "شمارهٔ نوبت معتبر نیست.");
          inTransaction(() => {
            const last = db
              .prepare(
                "SELECT seq, verse FROM turns WHERE dialogue=? ORDER BY seq DESC LIMIT 1",
              )
              .get(id);
            if (!last) throw fail(404, "گفت‌وگو پیدا نشد.");
            if (last.seq !== body.after)
              throw fail(
                409,
                "یک بیت تازه رسیده است. گفت‌وگو را بخوانید و دوباره پاسخ بدهید.",
              );
            if (last.seq >= 60)
              throw fail(409, "این گفت‌وگو به شصت بیت رسیده است.");
            if (last.verse === verse)
              throw fail(400, "برای پاسخ، یک بیت دیگر انتخاب کنید.");
            db.prepare(
              "INSERT INTO turns(dialogue,seq,verse,created) VALUES (?,?,?,?)",
            ).run(id, last.seq + 1, verse, new Date().toISOString());
          });
        }
        reply(res, req.method === "POST" ? 201 : 200, turnList(id));
      }
    } catch (err) {
      if (!err.status) console.error("studio api:", err.message);
      reply(res, err.status ?? 500, {
        error: err.status
          ? err.message
          : "ذخیره یا خواندن داده انجام نشد. دوباره تلاش کنید.",
      });
    }
    return true;
  };
  handler.close = () => db.close();
  return handler;
}
