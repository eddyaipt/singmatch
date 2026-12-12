-- Shipsite event storage (owner-accounts.md, "Events"), applied to the site's
-- Worker D1 for preview and production. Rows are written by POST /api/_site/events:
-- id "evt_" + 16 lowercase hex characters, name matching ^[a-z][a-z0-9_]{1,39}$,
-- path = the page, props = a JSON object of a few short values, occurred_at = the
-- Worker's ISO time, sid = the visit id only in session mode after consent, empty
-- otherwise. The Worker indexes occurred_at, rate-limits per visitor and deletes
-- rows older than 90 days.

CREATE TABLE IF NOT EXISTS shipsite_events (
  id          TEXT PRIMARY KEY CHECK (length(id) = 20 AND substr(id, 1, 4) = 'evt_' AND id GLOB 'evt_[0-9a-f]*'),
  name        TEXT NOT NULL,
  path        TEXT NOT NULL,
  props       TEXT,
  occurred_at TEXT NOT NULL,
  sid         TEXT
);

CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at ON shipsite_events (occurred_at);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_sid ON shipsite_events (sid);
