import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { createStudioApi } from "./server/studio.mjs";

const publicDir = fileURLToPath(new URL("./public/", import.meta.url));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

export async function createApp({
  dataDir = process.env.DATA_DIR ||
    fileURLToPath(new URL("./.runtime/", import.meta.url)),
} = {}) {
  const verses = JSON.parse(
    await readFile(path.join(publicDir, "data/verses.json"), "utf8"),
  );
  const api = createStudioApi({
    dataDir,
    verseIds: new Set(verses.map((verse) => verse.id)),
  });
  const server = http.createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "same-origin");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    );
    try {
      const { pathname } = new URL(req.url, "http://localhost");
      if (pathname.startsWith("/api/")) {
        res.setHeader("Cache-Control", "no-store");
        if (await api(req, res, pathname)) return;
        res.writeHead(404).end();
        return;
      }
      if (!["GET", "HEAD"].includes(req.method)) {
        res.writeHead(405, { Allow: "GET, HEAD" }).end();
        return;
      }
      const filepath = path.resolve(
        publicDir,
        "." + (pathname === "/" ? "/index.html" : decodeURIComponent(pathname)),
      );
      if (!filepath.startsWith(publicDir) || filepath.includes("\0")) {
        res.writeHead(404).end();
        return;
      }
      const info = await stat(filepath);
      if (!info.isFile()) {
        res.writeHead(404).end();
        return;
      }
      const etag = '"' + info.size + "-" + Math.floor(info.mtimeMs) + '"';
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("ETag", etag);
      if (req.headers["if-none-match"] === etag) {
        res.writeHead(304).end();
        return;
      }
      res.writeHead(200, {
        "Content-Type":
          mime[path.extname(filepath)] || "application/octet-stream",
        "Content-Length": info.size,
      });
      if (req.method === "HEAD") res.end();
      else
        createReadStream(filepath)
          .on("error", () => res.destroy())
          .pipe(res);
    } catch (err) {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      const status =
        err.code === "ENOENT" || err.code === "ENOTDIR"
          ? 404
          : err instanceof URIError
            ? 400
            : 500;
      if (status === 500) console.error(err);
      res.writeHead(status).end();
    }
  });
  server.once("close", api.close);
  return server;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const app = await createApp();
  const host = process.env.HOST || "127.0.0.1";
  const port = Number(process.env.PORT || 4173);
  app.listen(port, host, () =>
    console.log(
      "Gharabat listening at http://" + host + ":" + app.address().port,
    ),
  );
}
