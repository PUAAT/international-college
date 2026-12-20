CREATE TABLE IF NOT EXISTS guestbook_entries (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  island TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK(status IN ('pending','public')),
  at TEXT NOT NULL,
  ip_hash TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS guestbook_status ON guestbook_entries(status, id);
CREATE INDEX IF NOT EXISTS guestbook_ip ON guestbook_entries(ip_hash, at);
