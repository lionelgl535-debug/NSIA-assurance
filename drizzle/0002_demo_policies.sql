CREATE TABLE demo_policies (
  owner TEXT NOT NULL,
  code TEXT NOT NULL,
  product TEXT NOT NULL,
  schedule TEXT NOT NULL,
  payments TEXT NOT NULL,
  paid INTEGER NOT NULL,
  PRIMARY KEY (owner, code)
);
