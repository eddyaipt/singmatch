-- 0001 — shipsite_events: measurement rows reported by the site's
-- POST /api/_site/events route and by Worker-side funnel writes
-- (checkout_started / purchase / refund / checkout_completed use the same
-- table with "evs_"-prefixed ids). Page/browser events use "evt_" ids.
-- props is a JSON object of a few short values; sid is the visit id in
-- "session" mode after consent and empty otherwise (aggregate mode).
CREATE TABLE IF NOT EXISTS shipsite_events (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  path        TEXT,
  props       TEXT,
  occurred_at TEXT NOT NULL,
  sid         TEXT
);

-- Index on occurred_at supports the data view's time-range reads and the
-- cleanup of rows older than 90 days.
CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at
  ON shipsite_events (occurred_at);

-- Index on sid supports per-visit funnel reads and per-visitor rate limiting.
CREATE INDEX IF NOT EXISTS idx_shipsite_events_sid
  ON shipsite_events (sid);
