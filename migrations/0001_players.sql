-- Лише прізвисько і прогрес: жодних імен, пошти чи IP (це діти, частина — чужі).
CREATE TABLE profiles(
  id TEXT PRIMARY KEY, nick TEXT NOT NULL, nick_key TEXT NOT NULL UNIQUE,
  salt TEXT NOT NULL, pin TEXT NOT NULL,
  state TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 1,
  fails INTEGER NOT NULL DEFAULT 0, locked INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL, updated INTEGER NOT NULL);
-- profile_id заповнений = посилання на новий код для вже наявного гравця
CREATE TABLE invites(code TEXT PRIMARY KEY, profile_id TEXT, expires INTEGER NOT NULL, used INTEGER);
CREATE TABLE sessions(token TEXT PRIMARY KEY, profile_id TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX sessions_profile ON sessions(profile_id);
