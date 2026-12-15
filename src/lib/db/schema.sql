-- Bible study graph schema (Postgres)

CREATE TABLE IF NOT EXISTS nodes (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS verses (
  id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  translation TEXT NOT NULL,
  book TEXT NOT NULL,
  chapter INT NOT NULL,
  verse INT NOT NULL,
  text TEXT NOT NULL DEFAULT '',
  UNIQUE (translation, book, chapter, verse)
);

CREATE INDEX IF NOT EXISTS verses_book_chapter_idx ON verses (translation, book, chapter);
CREATE INDEX IF NOT EXISTS verses_ref_idx ON verses (book, chapter, verse);

CREATE TABLE IF NOT EXISTS people (
  id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  summary TEXT
);

CREATE TABLE IF NOT EXISTS places (
  id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  summary TEXT
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  date_start TEXT,
  date_end TEXT,
  summary TEXT
);

CREATE TABLE IF NOT EXISTS themes (
  id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  summary TEXT
);

CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'image',
  summary TEXT
);

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  title TEXT,
  body TEXT NOT NULL,
  provenance TEXT
);

CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  citation TEXT,
  url TEXT
);

CREATE TABLE IF NOT EXISTS edges (
  id TEXT PRIMARY KEY,
  from_id TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  to_id TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS edges_from_idx ON edges (from_id);
CREATE INDEX IF NOT EXISTS edges_to_idx ON edges (to_id);
CREATE INDEX IF NOT EXISTS edges_type_idx ON edges (type);

-- Strong's lexicon
CREATE TABLE IF NOT EXISTS strongs (
  number TEXT PRIMARY KEY,
  language TEXT NOT NULL CHECK (language IN ('H', 'G')),
  lemma TEXT NOT NULL,
  transliteration TEXT,
  gloss TEXT,
  definition TEXT,
  kjv_def TEXT
);

CREATE INDEX IF NOT EXISTS strongs_lemma_idx ON strongs (lemma);
CREATE INDEX IF NOT EXISTS strongs_gloss_idx ON strongs USING gin (to_tsvector('english', coalesce(gloss, '') || ' ' || coalesce(kjv_def, '')));

-- Word alignment: English word in a verse → Strong's number(s)
CREATE TABLE IF NOT EXISTS word_alignments (
  id BIGSERIAL PRIMARY KEY,
  book TEXT NOT NULL,
  chapter INT NOT NULL,
  verse INT NOT NULL,
  position INT NOT NULL,
  english_word TEXT NOT NULL,
  strongs_number TEXT NOT NULL REFERENCES strongs(number),
  UNIQUE (book, chapter, verse, position, strongs_number)
);

CREATE INDEX IF NOT EXISTS word_alignments_lookup_idx ON word_alignments (book, chapter, verse);
CREATE INDEX IF NOT EXISTS word_alignments_word_idx ON word_alignments (lower(english_word));

-- Original language tokens per verse (optional granular store)
CREATE TABLE IF NOT EXISTS original_tokens (
  id BIGSERIAL PRIMARY KEY,
  book TEXT NOT NULL,
  chapter INT NOT NULL,
  verse INT NOT NULL,
  position INT NOT NULL,
  language TEXT NOT NULL,
  surface TEXT NOT NULL,
  strongs_number TEXT,
  UNIQUE (book, chapter, verse, position, language)
);

CREATE INDEX IF NOT EXISTS original_tokens_verse_idx ON original_tokens (book, chapter, verse);
