CREATE TABLE demo_clients (
  code TEXT PRIMARY KEY,
  phone TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE TABLE client_challenges (
  owner TEXT PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  purpose TEXT NOT NULL,
  channel TEXT NOT NULL,
  handle TEXT NOT NULL,
  remaining INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE client_sessions (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  code TEXT NOT NULL,
  channel TEXT NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE client_limits (
  owner TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
