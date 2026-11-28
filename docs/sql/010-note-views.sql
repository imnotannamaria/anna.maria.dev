-- The counter at the end of a note: "you are the 212th to read this".
-- Run this in the Supabase SQL editor, after 009. Mirrored in lib/notes/schema.ts.
--
-- One row per note, holding how many people have reached its end. Nothing about who: a visitor
-- is counted once because their browser keeps the number it was given, not because anything here
-- remembers them. The route only accepts the slug of a published note and is rate limited, so a
-- script cannot fill the table with made-up notes.
--
-- Creates only. It does not drop or change anything that exists.

create table if not exists note_views (
  slug        text primary key,
  views       integer not null default 0 check (views >= 0),
  updated_at  timestamptz not null default now()
);
