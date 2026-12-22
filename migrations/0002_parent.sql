-- Один батьківський вхід. setup — хеш одноразового посилання, за яким задають пароль.
CREATE TABLE parent(
  id INTEGER PRIMARY KEY CHECK(id=1), salt TEXT, pass TEXT,
  fails INTEGER NOT NULL DEFAULT 0, locked INTEGER NOT NULL DEFAULT 0,
  setup TEXT, setup_till INTEGER NOT NULL DEFAULT 0);
CREATE TABLE parent_sessions(token TEXT PRIMARY KEY, created INTEGER NOT NULL, seen INTEGER NOT NULL);
