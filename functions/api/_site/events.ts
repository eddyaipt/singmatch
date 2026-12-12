/**
 * POST /api/_site/events — the site's one measurement endpoint (owner-accounts.md,
 * "Events"), implemented as a Cloudflare Pages Function.
 *
 * Why a Pages Function and no Worker: this project deploys as Cloudflare Pages from
 * dist/ (wrangler.toml), and an asset host alone answers 405 to a POST against a
 * static path — exactly what the live site answered before this file existed. A file
 * under functions/ is routed before static assets, so this handler alone replaces
 * that 405. No Worker is created; wrangler.toml stays a Pages config.
 *
 * The contract it serves:
 * - Accepts the measurement kit's payload (src/lib/track.ts POSTs {name, path, props,
 *   sid}, one event per request, sendBeacon or keepalive fetch) as a single object or
 *   an array of objects, including an empty sid — what the kit sends in this site's
 *   "aggregate" mode (src/lib/analyticsSettings.ts).
 * - Validates every event before anything is stored: name must match
 *   ^[a-z][a-z0-9_]{1,39}$, path must be a string (defaulting to "/"), props must be
 *   a JSON object and sid a string. props are reduced to a few short scalar values
 *   (strings/numbers/booleans, capped) before storing — never what the visitor typed
 *   or uploaded. Malformed payloads answer 400 and store nothing.
 * - Refuses the four Worker-only names — purchase, refund, checkout_started,
 *   checkout_completed — with 400 and stores nothing: only Worker code writes those,
 *   with "evs_" ids. run_qa_checks posts checkout_completed here and expects the 400.
 * - Generates id as "evt_" + 16 lowercase hex characters, sets occurred_at to the
 *   server's ISO time, and inserts into shipsite_events (created by
 *   migrations/0001_shipsite_events.sql) in the D1 bound as DB in wrangler.toml — one
 *   transactional batch per request, so its rows land together or not at all.
 * - Answers 204 once the rows are in. DB failures and a missing DB binding are logged
 *   and swallowed: the kit's POST is fire-and-forget and must never surface a 500.
 * - Rate-limits per visitor (x-shipsite-qa-visit header when present, else the
 *   connecting IP; best-effort, in this isolate's memory only, so aggregate mode
 *   still keeps nothing about the visitor) and deletes rows older than 90 days on a
 *   small share of requests. The occurred_at/sid indexes come from the migration.
 *
 * The repo's tsconfig does not compile functions/, the file imports nothing, and the
 * small D1 shapes below are declared locally — the Pages build bundles it standalone
 * without a new dependency.
 */

/** Minimal D1 prepared-statement shape used here (declared locally — no new dependency). */
interface ShipsiteStatement {
  bind(...values: (string | number | null)[]): ShipsiteStatement;
  run(): Promise<unknown>;
}

/** Minimal D1 database shape used here: the binding wrangler.toml names DB. */
interface ShipsiteD1 {
  prepare(query: string): ShipsiteStatement;
  batch(statements: ShipsiteStatement[]): Promise<unknown>;
}

/** The function's env: the D1 database the site's Pages project binds as DB. */
interface EventFunctionEnv {
  DB?: ShipsiteD1;
}

/** Only what the handler reads from the Pages Function context. */
interface EventFunctionContext {
  request: Request;
  env: EventFunctionEnv;
}

/** A normalized event, ready for the shipsite_events insert. */
interface StoredEvent {
  id: string;
  name: string;
  path: string;
  props: string;
  occurred_at: string;
  sid: string;
}

/** The plan's event-name grammar for browser-reported events. */
const NAME_PATTERN = /^[a-z][a-z0-9_]{1,39}$/;

/**
 * The four names only Worker code writes (checkout route, payment webhook), straight
 * into shipsite_events with "evs_" ids. This browser endpoint refuses them with 400
 * and stores nothing: a payment the page reported is no payment.
 */
const WORKER_ONLY_NAMES = new Set(["purchase", "refund", "checkout_started", "checkout_completed"]);

/** The kit sends one event per POST; a request carrying more than this is refused. */
const MAX_EVENTS_PER_REQUEST = 20;

/** A request body larger than this is refused without parsing. */
const MAX_BODY_BYTES = 64_000;

/** Row-size caps: a few short values per event, whatever a client sends. */
const MAX_PATH_LENGTH = 512;
const MAX_PROPS_PER_EVENT = 16;
const MAX_PROP_KEY_LENGTH = 40;
const MAX_PROP_VALUE_LENGTH = 200;
const MAX_SID_LENGTH = 64;

/** Rows older than this are deleted (plan "Events": 90 days). */
const ROW_TTL_MS = 90 * 24 * 60 * 60 * 1000;

/** Per-visitor rate limit (x-shipsite-qa-visit, else connecting IP). */
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_EVENTS = 60;

const INSERT_SQL =
  "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?1, ?2, ?3, ?4, ?5, ?6)";

/**
 * Best-effort rate-limit buckets, kept in this isolate's memory only: nothing about
 * the visitor is stored or persisted, so the aggregate-mode promise (no cookie, no
 * storage, nothing kept to measure) stays true. Anonymous aggregate traffic carries
 * no key and is not limited; QA's x-shipsite-qa-visit requests and other bursts are.
 */
const rateBuckets = new Map<string, { count: number; resetsAt: number }>();

function visitorKey(request: Request): string | null {
  const qaVisit = request.headers.get("x-shipsite-qa-visit");
  if (qaVisit) return `qa:${qaVisit.slice(0, MAX_SID_LENGTH)}`;
  const ip = request.headers.get("cf-connecting-ip");
  return ip ? `ip:${ip}` : null;
}

function rateLimited(key: string | null, events: number, now: number): boolean {
  if (!key) return false;
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetsAt <= now) {
    if (rateBuckets.size >= 10_000) rateBuckets.clear();
    rateBuckets.set(key, { count: events, resetsAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  bucket.count += events;
  return bucket.count > RATE_LIMIT_MAX_EVENTS;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A valid browser event name, or null when the name is malformed or Worker-only. */
function normalizeName(raw: unknown): string | null {
  if (typeof raw !== "string" || !NAME_PATTERN.test(raw)) return null;
  return WORKER_ONLY_NAMES.has(raw) ? null : raw;
}

/** The page path as the kit sends it (window.location.pathname); "/" when omitted. */
function normalizePath(raw: unknown): string | null {
  if (raw === undefined || raw === null) return "/";
  if (typeof raw !== "string") return null;
  const path = raw.trim();
  if (path.length === 0) return "/";
  if (path.length > MAX_PATH_LENGTH) return null;
  return path.startsWith("/") ? path : `/${path}`;
}

/**
 * props as the plan defines them: a JSON object of a few short values — a format, a
 * plan id, a duration, the funnel/probe/retry tags — never what the visitor typed or
 * uploaded. Values that are not string/number/boolean (and keys past the caps) are
 * dropped before storing, not refused, so one odd value cannot lose the event.
 */
function normalizeProps(raw: unknown): string | null {
  if (raw === undefined || raw === null) return "{}";
  if (!isPlainObject(raw)) return null;
  const props: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (Object.keys(props).length >= MAX_PROPS_PER_EVENT) break;
    if (key.length === 0 || key.length > MAX_PROP_KEY_LENGTH) continue;
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    if (typeof value === "string") {
      props[key] = value.slice(0, MAX_PROP_VALUE_LENGTH);
    } else if (typeof value === "number" && Number.isFinite(value)) {
      props[key] = value;
    } else if (typeof value === "boolean") {
      props[key] = value;
    }
  }
  return JSON.stringify(props);
}

/** sid as the page sent it — "" in this site's aggregate mode — capped in length. */
function normalizeSid(raw: unknown): string | null {
  if (raw === undefined || raw === null) return "";
  if (typeof raw !== "string") return null;
  return raw.length > MAX_SID_LENGTH ? null : raw;
}

/** "evt_" + 16 lowercase hex characters — exactly what the migration's CHECK admits. */
function newEventId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return `evt_${hex}`;
}

/** Normalize one raw event, or null when a field is malformed or the name is refused. */
function normalizeEvent(raw: Record<string, unknown>): StoredEvent | null {
  const name = normalizeName(raw.name);
  const path = normalizePath(raw.path);
  const props = normalizeProps(raw.props);
  const sid = normalizeSid(raw.sid);
  if (name === null || path === null || props === null || sid === null) return null;
  return { id: newEventId(), name, path, props, occurred_at: new Date().toISOString(), sid };
}

function badRequest(reason: string): Response {
  return new Response(JSON.stringify({ error: reason }), {
    status: 400,
    headers: { "Content-Type": "application/json" },
  });
}

function noContent(): Response {
  return new Response(null, { status: 204 });
}

/**
 * Rows older than 90 days are deleted (plan "Events"). Pages Functions here have no
 * cron, so this runs on a small random share of requests instead; its failures are
 * logged and swallowed and can never affect the response.
 */
async function maybeDeleteOldRows(db: ShipsiteD1): Promise<void> {
  if (Math.random() >= 0.02) return;
  try {
    const cutoff = new Date(Date.now() - ROW_TTL_MS).toISOString();
    await db.prepare("DELETE FROM shipsite_events WHERE occurred_at < ?1").bind(cutoff).run();
  } catch (error) {
    console.error("POST /api/_site/events: 90-day cleanup failed", error);
  }
}

/**
 * The POST handler. The live route answers here before static assets, so the 405 the
 * asset host used to give the kit's POSTs is gone; other methods (GET, HEAD) are
 * answered 405 by the Pages router, which is correct for a POST-only endpoint.
 */
export async function onRequestPost(context: EventFunctionContext): Promise<Response> {
  const { request, env } = context;

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) return badRequest("payload too large");

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return badRequest("body must be JSON");
  }

  // The kit's shape is a single object; an array of objects is accepted too. Anything
  // else — including JSON null, a string or a number — is malformed.
  const rawEvents = Array.isArray(payload) ? payload : [payload];
  if (!rawEvents.every(isPlainObject)) return badRequest("each event must be a JSON object");
  if (rawEvents.length === 0) return noContent(); // an empty batch has nothing to store
  if (rawEvents.length > MAX_EVENTS_PER_REQUEST) return badRequest("too many events");

  // Normalize everything before the first statement runs, so a batch carrying a
  // refused event (e.g. checkout_completed) answers 400 and stores nothing.
  const events: StoredEvent[] = [];
  for (const raw of rawEvents as Record<string, unknown>[]) {
    const event = normalizeEvent(raw);
    if (event === null) return badRequest("event refused: malformed fields or a Worker-only name");
    events.push(event);
  }

  if (rateLimited(visitorKey(request), events.length, Date.now())) {
    return new Response(JSON.stringify({ error: "rate limited" }), {
      status: 429,
      headers: { "Content-Type": "application/json", "Retry-After": "60" },
    });
  }

  const db = env.DB;
  if (!db) {
    // wrangler.toml declares the DB binding; without it there is nowhere to store,
    // and the route must still answer without noise.
    console.error("POST /api/_site/events: no D1 binding named DB in env — event not stored");
    return noContent();
  }

  try {
    // One batch is one transaction: this request's rows land together or not at all.
    await db.batch(
      events.map((event) =>
        db
          .prepare(INSERT_SQL)
          .bind(event.id, event.name, event.path, event.props, event.occurred_at, event.sid),
      ),
    );
  } catch (error) {
    // Swallow and log: the kit's POST is fire-and-forget and must never see a 500.
    console.error("POST /api/_site/events: shipsite_events insert failed", error);
    return noContent();
  }

  await maybeDeleteOldRows(db);
  return noContent();
}
