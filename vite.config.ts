import { defineConfig } from "vitest/config";
import type { Plugin, PreviewServer, ViteDevServer } from "vite";
import fs from "node:fs";
import { resolve } from "node:path";
import { redirectFor } from "./src/lib/i18n.ts";
import { SITE } from "./src/lib/config.ts";
import { GATES } from "./src/strings/copy.ts";
import { analyticsCsp } from "./src/lib/render.ts";
import { analyticsLoaderHtml } from "./src/lib/analyticsLoader.ts";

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

/**
 * Production-build gate for the owner's analytics tags — the equivalent of
 * NEXT_PUBLIC_BUILD_ENV=production that src/lib/analyticsLoader.ts reads through the
 * __ANALYTICS_PRODUCTION_BUILD__ define below. True only for the deployable production
 * build (`vite build` → dist/): an explicit NEXT_PUBLIC_BUILD_ENV wins; Cloudflare Pages
 * preview branches (CF_PAGES_BRANCH, any branch other than main) never count as
 * production; and the dev server, vitest and vite-node page generation always resolve
 * to false, so previews and development inject no analytics scripts.
 */
function productionBuild(command: "build" | "serve", mode: string): boolean {
  const forced = process.env.NEXT_PUBLIC_BUILD_ENV;
  if (forced !== undefined) return forced === "production";
  if (command !== "build" || mode !== "production") return false;
  const pagesBranch = process.env.CF_PAGES_BRANCH;
  return pagesBranch === undefined || pagesBranch === "main";
}

/**
 * Build-only HTML injection so every dist page carries the analytics CSP meta and runs
 * the loader module — including the hand-authored ja/voice-tuner guide page that
 * renderPage does not generate. Generated pages already carry both (render.ts) and are
 * left untouched.
 */
function analyticsHtmlInjection(): Plugin {
  return {
    name: "singmatch-analytics-html",
    apply: "build",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const additions: string[] = [];
        if (!html.includes("Content-Security-Policy")) {
          additions.push(`<meta http-equiv="Content-Security-Policy" content="${analyticsCsp()}" />`);
        }
        if (!html.includes("/src/lib/analyticsLoader.ts")) {
          additions.push(analyticsLoaderHtml());
        }
        if (additions.length === 0) return html;
        return html.replace("</head>", `    ${additions.join("\n    ")}\n  </head>`);
      },
    },
  };
}

export default defineConfig(({ command, mode }) => ({
  define: { __ANALYTICS_PRODUCTION_BUILD__: JSON.stringify(productionBuild(command, mode)) },
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
  plugins: [localeRedirects(), stripGatedCopy(), analyticsHtmlInjection()],
  build: { rollupOptions: { input: inputs() } },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
}));
