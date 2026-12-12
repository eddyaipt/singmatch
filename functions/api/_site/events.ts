/**
 * Pages Function: POST /api/_site/events — the site's own measurement endpoint.
 *
 * The analytics kit posts one event at a time as {name, path, props, sid} from the
 * browser (keepalive fetch or sendBeacon, same origin; sid is "" in aggregate mode).
 * Before this Function existed the path had no handler, so the live POST answered
 * 405; with this file the route is served by Pages Functions on preview and
 * production.
 *
 * The accepted event is written to shipsite_events in the site's D1. The database
 * (named singmatch-events) is bound to the Pages project as DB by Shipsite's
 * deployment step — the repository can neither create a D1 database nor carry a
 * usable database_id (a placeholder id in wrangler.toml failed the site's own
 * Pages deploy validation, so no binding is declared there; see wrangler.toml).
 * A missing binding or a failed write never fails the request: recordEvent() only
 * reports whether the row was stored, so the 202 ack — and the browser-side
 * reporting — stay the same either way.
 *
 * Dependency-free on purpose: no imports (nothing from src/), no DOM assumptions —
 * this file is bundled by the Pages Functions build (workerd), not by Vite.
 */

/** One event as the kit sends it. props is optional; sid may be "" (aggregate). */
interface EventBody {
  name: string;
  path: string;
  props: Record<string, unknown>;
  sid: string;
}

/** Minimal view of the Pages Function context (no @cloudflare/workers-types import). */
interface FunctionContext {
  request: Request;
  env: Record<string, unknown>;
}

/**
 * Events only the site's own Worker code may record, straight into shipsite_events
 * with an "evs_" id (checkout route, payment webhook). A browser POST can claim any
 * name, so these four are refused with 400 and nothing is stored — a payment the
 * page reported is no payment.
 */
const RESERVED_NAMES: ReadonlySet<string> = new Set([
  "checkout_started",
  "checkout_completed",
  "purchase",
  "refund",
]);

/** Rows kept in shipsite_events carry a lowercase event name (measurement plan). */
const NAME_PATTERN = /^[a-z][a-z0-9_]{1,39}$/;

/** Small JSON reply, no caching; shared by every branch below. */
function reply(
  status: number,
  body: Record<string, unknown>,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

/**
 * Parse and minimally validate one posted event: name a non-empty lowercase string,
 * path a string, props an optional JSON object, sid an optional string. Returns a
 * discriminated result so the handler answers 400 with a short code, never throws.
 */
async function parseEvent(
  request: Request,
): Promise<{ ok: true; event: EventBody } | { ok: false; error: "bad_json" | "invalid_event" | "reserved_name" }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, error: "bad_json" };
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, error: "invalid_event" };
  }
  const body = raw as Record<string, unknown>;
  const { name, path, props, sid } = body;
  if (typeof name !== "string" || !NAME_PATTERN.test(name)) {
    return { ok: false, error: "invalid_event" };
  }
  if (RESERVED_NAMES.has(name)) {
    return { ok: false, error: "reserved_name" };
  }
  if (typeof path !== "string") {
    return { ok: false, error: "invalid_event" };
  }
  if (props !== undefined && props !== null && (typeof props !== "object" || Array.isArray(props))) {
    return { ok: false, error: "invalid_event" };
  }
  if (sid !== undefined && sid !== null && typeof sid !== "string") {
    return { ok: false, error: "invalid_event" };
  }
  return {
    ok: true,
    event: {
      name,
      path,
      props:
        props !== null && typeof props === "object" && !Array.isArray(props)
          ? (props as Record<string, unknown>)
          : {},
      sid: typeof sid === "string" ? sid : "",
    },
  };
}

/** Minimal shape of the D1 binding this Function uses (no @cloudflare/workers-types import). */
interface D1Like {
  prepare(query: string): { bind(...values: unknown[]): { run(): Promise<unknown> } };
}

/** "evt_" plus 16 lowercase hex characters, from crypto.getRandomValues (8 bytes). */
function newEventId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return `evt_${hex}`;
}

/**
 * One insert into shipsite_events in the site's D1 (bound as DB by Shipsite's
 * deployment step; the table comes from migrations/0001_shipsite_events.sql).
 * The row: id "evt_"
 * plus 16 lowercase hex (never "evs_", that prefix is the Worker's own rows), name,
 * path, props as JSON text, occurred_at the server's ISO time, sid as sent ("" in
 * aggregate mode). Returns whether the row was stored — false when the DB binding
 * is absent or the write fails, so a measurement outage never becomes a failed
 * request and the page's reporting does not change.
 */
async function recordEvent(env: Record<string, unknown>, event: EventBody): Promise<boolean> {
  const db = env.DB as D1Like | undefined;
  if (!db || typeof db.prepare !== "function") return false;
  try {
    await db
      .prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
      .bind(newEventId(), event.name, event.path, JSON.stringify(event.props), new Date().toISOString(), event.sid)
      .run();
    return true;
  } catch {
    return false;
  }
}

/**
 * Every non-POST method on this route: 405 with the one allowed method. Pages
 * dispatches POST to onRequestPost and everything else here.
 */
export async function onRequest(_context: FunctionContext): Promise<Response> {
  return reply(405, { ok: false, error: "method_not_allowed" }, { allow: "POST" });
}

/**
 * POST /api/_site/events: parse one event and ack 202. A body the site refuses
 * (malformed JSON, bad fields, a Worker-only event name) gets 400 and is stored
 * nowhere.
 */
export async function onRequestPost(context: FunctionContext): Promise<Response> {
  const parsed = await parseEvent(context.request);
  if (!parsed.ok) {
    return reply(400, { ok: false, error: parsed.error });
  }
  const stored = await recordEvent(context.env, parsed.event);
  return reply(202, { ok: true, stored });
}
