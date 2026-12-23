-- V5.0: Web Push subscriptions, per-subscription delivery dedup, and per-item collaborative shopping checks
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id TEXT PRIMARY KEY NOT NULL,
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS push_deliveries (
  sub_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  send_at_ms INTEGER NOT NULL,
  sent_at_ms INTEGER NOT NULL,
  PRIMARY KEY (sub_id, item_id, send_at_ms)
);

CREATE TABLE IF NOT EXISTS shopping_checks (
  share_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  bought INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (share_id, item_id)
);
