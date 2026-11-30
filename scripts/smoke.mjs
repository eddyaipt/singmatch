#!/usr/bin/env node
/**
 * Local HTTP smoke test against `node scripts/preview.mjs` (dist/, 127.0.0.1 only).
 * Starts the server, checks pages/headers/robots/redirects, then stops the server.
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 4173);
const base = `http://127.0.0.1:${PORT}`;
const srv = spawn(process.execPath, ["scripts/preview.mjs"], { cwd: root, env: { ...process.env, PORT: String(PORT) }, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((r) => srv.stdout.once("data", r));

let fail = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
  if (!cond) fail++;
};
const get = (p) => fetch(base + p, { redirect: "manual" });

try {
  const pages = ["/", "/ja/", "/de/", "/es/", "/about/", "/privacy/", "/terms/", "/licenses/", "/pitch-detector/", "/pitch-shifter/", "/reverse-audio/"];
  for (const p of pages) {
    const r = await get(p);
    const html = await r.text();
    ok(r.status === 200, `${p} 200 (got ${r.status})`);
    const xrobots = r.headers.get("x-robots-tag") ?? "";
    ok(!/noindex/i.test(xrobots), `${p} no X-Robots-Tag noindex (got ${xrobots || "none"})`);
    ok(!/<meta\b[^>]*\bname=["']robots["'][^>]*noindex/i.test(html) && !/<meta\b[^>]*noindex[^>]*\bname=["']robots["']/i.test(html), `${p} no robots noindex meta`);
    const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "";
    ok(canon.endsWith(p), `${p} self canonical ${canon}`);
  }
  for (const p of ["/", "/ja/", "/de/", "/es/"]) {
    const html = await (await get(p)).text();
    const alts = [...html.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => m[1]).join(",");
    ok(alts === "en,ja,de,es,x-default", `${p} hreflang ${alts}`);
    const lang = html.match(/<html lang="([^"]+)"/)?.[1];
    ok(lang === (p === "/" ? "en" : p.slice(1, 3)), `${p} <html lang="${lang}">`);
  }
  const robots = await get("/robots.txt");
  const rtxt = await robots.text();
  ok(robots.status === 200, "robots.txt 200");
  ok(/^Allow:\s*\/\s*$/m.test(rtxt) && !/Disallow:\s*\//i.test(rtxt), "robots.txt Allow: /");
  ok(/^Sitemap: https:\/\/singmatch\.app\/sitemap\.xml$/m.test(rtxt), "robots.txt Sitemap line");
  ok(!/noindex/i.test(robots.headers.get("x-robots-tag") ?? ""), "robots.txt has no X-Robots-Tag noindex");
  for (const [from, to] of [["/voice-tuner/", "/"], ["/voice-tuner", "/"], ["/de/voice-tuner/", "/de/"], ["/en/", "/"]]) {
    const r = await get(from);
    ok(r.status === 301 && r.headers.get("location") === to, `${from} → 301 ${r.headers.get("location")}`);
  }
  for (const [from, to] of [
    ["/pitch-detector", "/pitch-detector/"],
    ["/pitch-shifter", "/pitch-shifter/"],
    ["/reverse-audio", "/reverse-audio/"],
    ["/licenses", "/licenses/"],
  ]) {
    const r = await get(from);
    ok(r.status === 308 && r.headers.get("location") === to, `${from} → 308 ${r.headers.get("location")}`);
  }
  // No language auto-redirect: Accept-Language must not change /
  const ja = await fetch(base + "/", { redirect: "manual", headers: { "Accept-Language": "ja-JP,ja;q=0.9" } });
  ok(ja.status === 200, "/ with Accept-Language: ja stays 200 (no auto-redirect)");
  for (const p of ["/fr/", "/ja/privacy/", "/nope/"]) ok((await get(p)).status === 404, `${p} 404`);
  const js = (await (await get("/")).text()).match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
  ok(!!js && (await get(js)).status === 200, `bundle ${js} 200`);
} finally {
  srv.kill("SIGTERM");
}
console.log(fail ? `SMOKE FAILED (${fail})` : "SMOKE OK");
process.exit(fail ? 1 : 0);
