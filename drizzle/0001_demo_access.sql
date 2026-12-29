CREATE TABLE demo_access (
  owner TEXT NOT NULL,
  code TEXT NOT NULL,
  activated INTEGER NOT NULL,
  PRIMARY KEY (owner, code)
);
