CREATE TABLE IF NOT EXISTS demo_subscriptions (
  owner TEXT NOT NULL,
  code TEXT NOT NULL,
  product TEXT NOT NULL,
  options TEXT NOT NULL,
  schedule TEXT NOT NULL,
  payments TEXT NOT NULL DEFAULT '[]',
  paid INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (owner, code, product)
);
