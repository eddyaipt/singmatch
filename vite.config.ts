import { defineConfig } from "vitest/config";
import type { Plugin, PreviewServer, ViteDevServer } from "vite";
import fs from "node:fs";
import { resolve } from "node:path";
import { redirectFor } from "./src/lib/i18n.ts";
import { SITE } from "./src/lib/config.ts";
import { GATES } from "./src/strings/copy.ts";

/** PRD §2.3 301s on dev and vite preview servers. Binds are 127.0.0.1 only (see server/preview). */
function localeRedirects(): Plugin {
  const hook = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use((req, res, next) => {
      const raw = req.url ?? "/";
      const q = raw.indexOf("?");
      const pathname = q === -1 ? raw : raw.slice(0, q);
      const target = redirectFor(pathname);
      if (target) {
        res.statusCode = 301;
        res.setHeader("Location", target + (q === -1 ? "" : raw.slice(q)));
        res.end();
        return;
      }
      next();
    });
  };
  return { name: "singmatch-locale-redirects", configureServer: hook, configurePreviewServer: hook };
}

/**
 * Build-time strip of closed-gate copy values from the client JS bundle.
 * i18n-copy/*.json (approved source) is left intact; HTML already omits these keys via gates.
 * apply: "build" so vitest and `vite-node` page generation still see the full copy.
 */
function stripGatedCopy(): Plugin {
  const locales = /(?:^|\/)i18n-copy\/(en|ja|de|es)\.json(?:\?|$)/;
  return {
    name: "singmatch-strip-gated-copy",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (!locales.test(id)) return;
      const data = JSON.parse(code) as Record<string, string>;
      let changed = false;
      for (const [key, flag] of Object.entries(GATES)) {
        if (!SITE[flag] && key in data) {
          data[key] = "";
          changed = true;
        }
      }
      if (!changed) return;
      return { code: JSON.stringify(data), map: null };
    },
  };
}

function inputs(): Record<string, string> {
  const file = resolve(__dirname, "pages.json");
  const list: string[] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : ["index.html"];
  return Object.fromEntries(list.map((p) => [p.replace(/\/?index\.html$/, "") || "home", resolve(__dirname, p)]));
}

export default defineConfig({
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
  plugins: [localeRedirects(), stripGatedCopy()],
  build: { rollupOptions: { input: inputs() } },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
});
