export type NodeKind =
  | "verse"
  | "person"
  | "place"
  | "event"
  | "theme"
  | "media"
  | "note"
  | "source";

export type EdgeType =
  | "REFERS_TO"
  | "MENTIONS"
  | "PARTICIPATES"
  | "LOCATED_AT"
  | "ILLUSTRATES"
  | "ANNOTATES"
  | "FOLLOWS"
  | "CONTEMPORANEOUS";

export type EdgeMeta = {
  certainty?: "certain" | "probable" | "possible" | "uncertain";
  date_start?: string;
  date_end?: string;
  source?: string;
  [key: string]: unknown;
};

export type Verse = {
  id: string;
  translation: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
};

export type Person = {
  id: string;
  name: string;
  aliases: string[];
  summary?: string | null;
};

export type Place = {
  id: string;
  name: string;
  aliases: string[];
  lat?: number | null;
  lng?: number | null;
  summary?: string | null;
};

export type Event = {
  id: string;
  name: string;
  date_start?: string | null;
  date_end?: string | null;
  summary?: string | null;
};

export type Media = {
  id: string;
  title: string;
  url: string;
  media_type: string;
  summary?: string | null;
};

export type Note = {
  id: string;
  title?: string | null;
  body: string;
  provenance?: string | null;
};

export type Source = {
  id: string;
  title: string;
  citation?: string | null;
  url?: string | null;
};

export type Edge = {
  id: string;
  from_id: string;
  to_id: string;
  type: EdgeType | string;
  meta: EdgeMeta;
  created_at?: string;
};

export type StrongsEntry = {
  number: string;
  language: "H" | "G";
  lemma: string;
  transliteration?: string | null;
  gloss?: string | null;
  definition?: string | null;
  kjv_def?: string | null;
};

export type GraphExport = {
  version: 1;
  exported_at: string;
  people: Person[];
  places: Place[];
  events: Event[];
  themes: { id: string; name: string; summary?: string | null }[];
  media: Media[];
  notes: Note[];
  sources: Source[];
  edges: Edge[];
};
