#!/usr/bin/env node
/**
 * Local preview server for dist/.
 * - Binds ONLY to 127.0.0.1 (never 0.0.0.0, no tunnels, no domain).
 * - After 阁主 confirmed launch on 2026-11-16 in 剑主's chat, this server no longer
 *   adds X-Robots-Tag: noindex (local preview matches production robots headers).
 * - PRD §2.3: /voice-tuner/ (and /{locale}/voice-tuner/) → 301 to that locale's home; /en/… → 301 to unprefixed.
 * - A directory path with no trailing slash → HTTP 308 to the slashed URL, matching live singmatch.app (2026-11-30).
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);
const SHIPPED = ["ja", "de", "es"];

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/vnd.microsoft.icon",
  ".xml": "application/xml; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".wav": "audio/wav",
};

if (!fs.existsSync(dist)) {
  console.error("dist/ is missing. Run: npm run build");
  process.exit(1);
}

export function redirectFor(pathname) {
  const m = pathname.match(/^\/(?:([a-z]{2})\/)?voice-tuner\/?$/);
  if (m) return m[1] && SHIPPED.includes(m[1]) ? `/${m[1]}/` : "/";
  const en = pathname.match(/^\/en(\/.*)?$/);
  if (en) return en[1] || "/";
  return null;
}

function send(res, status, body, type = "text/plain; charset=utf-8", extra = {}) {
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store",
    ...extra,
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const raw = req.url ?? "/";
  const q = raw.indexOf("?");
  const pathname = q === -1 ? raw : raw.slice(0, q);
  const search = q === -1 ? "" : raw.slice(q);
  const target = redirectFor(pathname);
  if (target) return send(res, 301, "", "text/plain; charset=utf-8", { Location: target + search });

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return send(res, 400, "Bad path");
  }
  let file = path.join(dist, path.normalize(decoded));
  if (!file.startsWith(dist)) return send(res, 400, "Bad path");
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!pathname.endsWith("/")) return send(res, 308, "", undefined, { Location: pathname + "/" + search });
    file = path.join(file, "index.html");
  }
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, "Not found");
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  send(res, 200, fs.readFileSync(file), type);
});

server.listen(PORT, HOST, () => {
  console.log(`SingMatch preview: http://${HOST}:${PORT}/  (127.0.0.1 only)`);
});
