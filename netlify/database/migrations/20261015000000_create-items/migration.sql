-- This creates the "items" table in the database.
-- Each character gets an id number (made automatically), a name (title),
-- a build (their race and class, like "Elf Wizard"),
-- and stats (random numbers, like "STR 12, DEX 9, CON 14, INT 16, WIS 10, CHA 8").

CREATE TABLE items (
  id    SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  build TEXT NOT NULL,
  stats TEXT NOT NULL
);