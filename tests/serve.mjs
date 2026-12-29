// Serves the static export the way GitHub Pages does: directory index files, gzip, a real 404.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { createGzip } from "node:zlib";

const root = join(import.meta.dirname, "..", "out");
const port = Number(process.env.PORT ?? 4173);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".pdf": "application/pdf", ".woff2": "font/woff2", ".txt": "text/plain" };
const compressible = new Set([".html", ".js", ".css", ".svg", ".txt"]);

const findFile = (pathname) => {
  const path = join(root, normalize(decodeURIComponent(pathname)));
  if (!path.startsWith(root) || !existsSync(path)) return null;
  if (!statSync(path).isDirectory()) return path;
  return existsSync(join(path, "index.html")) ? join(path, "index.html") : null;
};

createServer((request, response) => {
  const file = findFile(new URL(request.url, "http://localhost").pathname);
  const served = file ?? join(root, "404.html");
  const extension = extname(served);
  const isZipped = compressible.has(extension) && /gzip/.test(request.headers["accept-encoding"] ?? "");
  response.writeHead(file ? 200 : 404, {
    "Content-Type": types[extension] ?? "application/octet-stream",
    "Cache-Control": "max-age=600",
    ...(isZipped ? { "Content-Encoding": "gzip" } : { "Content-Length": statSync(served).size }),
  });
  if (request.method === "HEAD") return response.end();
  const stream = createReadStream(served);
  return isZipped ? stream.pipe(createGzip()).pipe(response) : stream.pipe(response);
}).listen(port, "127.0.0.1");
