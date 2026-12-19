CREATE TABLE trips (
 owner_id TEXT PRIMARY KEY NOT NULL,
 share_id TEXT UNIQUE,
 revision INTEGER NOT NULL,
 snapshot TEXT NOT NULL,
 changed_at INTEGER NOT NULL
);
