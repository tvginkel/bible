export type Testament = "OT" | "NT";

export type BookMeta = {
  id: string;
  name: string;
  testament: Testament;
  chapters: number;
  order: number;
};

/** Protestant canon book order with chapter counts. */
export const BOOKS: BookMeta[] = [
  { id: "GEN", name: "Genesis", testament: "OT", chapters: 50, order: 1 },
  { id: "EXO", name: "Exodus", testament: "OT", chapters: 40, order: 2 },
  { id: "LEV", name: "Leviticus", testament: "OT", chapters: 27, order: 3 },
  { id: "NUM", name: "Numbers", testament: "OT", chapters: 36, order: 4 },
  { id: "DEU", name: "Deuteronomy", testament: "OT", chapters: 34, order: 5 },
  { id: "JOS", name: "Joshua", testament: "OT", chapters: 24, order: 6 },
  { id: "JDG", name: "Judges", testament: "OT", chapters: 21, order: 7 },
  { id: "RUT", name: "Ruth", testament: "OT", chapters: 4, order: 8 },
  { id: "1SA", name: "1 Samuel", testament: "OT", chapters: 31, order: 9 },
  { id: "2SA", name: "2 Samuel", testament: "OT", chapters: 24, order: 10 },
  { id: "1KI", name: "1 Kings", testament: "OT", chapters: 22, order: 11 },
  { id: "2KI", name: "2 Kings", testament: "OT", chapters: 25, order: 12 },
  { id: "1CH", name: "1 Chronicles", testament: "OT", chapters: 29, order: 13 },
  { id: "2CH", name: "2 Chronicles", testament: "OT", chapters: 36, order: 14 },
  { id: "EZR", name: "Ezra", testament: "OT", chapters: 10, order: 15 },
  { id: "NEH", name: "Nehemiah", testament: "OT", chapters: 13, order: 16 },
  { id: "EST", name: "Esther", testament: "OT", chapters: 10, order: 17 },
  { id: "JOB", name: "Job", testament: "OT", chapters: 42, order: 18 },
  { id: "PSA", name: "Psalms", testament: "OT", chapters: 150, order: 19 },
  { id: "PRO", name: "Proverbs", testament: "OT", chapters: 31, order: 20 },
  { id: "ECC", name: "Ecclesiastes", testament: "OT", chapters: 12, order: 21 },
  { id: "SNG", name: "Song of Solomon", testament: "OT", chapters: 8, order: 22 },
  { id: "ISA", name: "Isaiah", testament: "OT", chapters: 66, order: 23 },
  { id: "JER", name: "Jeremiah", testament: "OT", chapters: 52, order: 24 },
  { id: "LAM", name: "Lamentations", testament: "OT", chapters: 5, order: 25 },
  { id: "EZK", name: "Ezekiel", testament: "OT", chapters: 48, order: 26 },
  { id: "DAN", name: "Daniel", testament: "OT", chapters: 12, order: 27 },
  { id: "HOS", name: "Hosea", testament: "OT", chapters: 14, order: 28 },
  { id: "JOL", name: "Joel", testament: "OT", chapters: 3, order: 29 },
  { id: "AMO", name: "Amos", testament: "OT", chapters: 9, order: 30 },
  { id: "OBA", name: "Obadiah", testament: "OT", chapters: 1, order: 31 },
  { id: "JON", name: "Jonah", testament: "OT", chapters: 4, order: 32 },
  { id: "MIC", name: "Micah", testament: "OT", chapters: 7, order: 33 },
  { id: "NAM", name: "Nahum", testament: "OT", chapters: 3, order: 34 },
  { id: "HAB", name: "Habakkuk", testament: "OT", chapters: 3, order: 35 },
  { id: "ZEP", name: "Zephaniah", testament: "OT", chapters: 3, order: 36 },
  { id: "HAG", name: "Haggai", testament: "OT", chapters: 2, order: 37 },
  { id: "ZEC", name: "Zechariah", testament: "OT", chapters: 14, order: 38 },
  { id: "MAL", name: "Malachi", testament: "OT", chapters: 4, order: 39 },
  { id: "MAT", name: "Matthew", testament: "NT", chapters: 28, order: 40 },
  { id: "MRK", name: "Mark", testament: "NT", chapters: 16, order: 41 },
  { id: "LUK", name: "Luke", testament: "NT", chapters: 24, order: 42 },
  { id: "JHN", name: "John", testament: "NT", chapters: 21, order: 43 },
  { id: "ACT", name: "Acts", testament: "NT", chapters: 28, order: 44 },
  { id: "ROM", name: "Romans", testament: "NT", chapters: 16, order: 45 },
  { id: "1CO", name: "1 Corinthians", testament: "NT", chapters: 16, order: 46 },
  { id: "2CO", name: "2 Corinthians", testament: "NT", chapters: 13, order: 47 },
  { id: "GAL", name: "Galatians", testament: "NT", chapters: 6, order: 48 },
  { id: "EPH", name: "Ephesians", testament: "NT", chapters: 6, order: 49 },
  { id: "PHP", name: "Philippians", testament: "NT", chapters: 4, order: 50 },
  { id: "COL", name: "Colossians", testament: "NT", chapters: 4, order: 51 },
  { id: "1TH", name: "1 Thessalonians", testament: "NT", chapters: 5, order: 52 },
  { id: "2TH", name: "2 Thessalonians", testament: "NT", chapters: 3, order: 53 },
  { id: "1TI", name: "1 Timothy", testament: "NT", chapters: 6, order: 54 },
  { id: "2TI", name: "2 Timothy", testament: "NT", chapters: 4, order: 55 },
  { id: "TIT", name: "Titus", testament: "NT", chapters: 3, order: 56 },
  { id: "PHM", name: "Philemon", testament: "NT", chapters: 1, order: 57 },
  { id: "HEB", name: "Hebrews", testament: "NT", chapters: 13, order: 58 },
  { id: "JAS", name: "James", testament: "NT", chapters: 5, order: 59 },
  { id: "1PE", name: "1 Peter", testament: "NT", chapters: 5, order: 60 },
  { id: "2PE", name: "2 Peter", testament: "NT", chapters: 3, order: 61 },
  { id: "1JN", name: "1 John", testament: "NT", chapters: 5, order: 62 },
  { id: "2JN", name: "2 John", testament: "NT", chapters: 1, order: 63 },
  { id: "3JN", name: "3 John", testament: "NT", chapters: 1, order: 64 },
  { id: "JUD", name: "Jude", testament: "NT", chapters: 1, order: 65 },
  { id: "REV", name: "Revelation", testament: "NT", chapters: 22, order: 66 },
];

export const BOOK_BY_ID = Object.fromEntries(BOOKS.map((b) => [b.id, b])) as Record<
  string,
  BookMeta
>;

/** Bible SuperSearch / common name → our book id */
export const BOOK_NAME_TO_ID: Record<string, string> = {
  Genesis: "GEN",
  Exodus: "EXO",
  Leviticus: "LEV",
  Numbers: "NUM",
  Deuteronomy: "DEU",
  Joshua: "JOS",
  Judges: "JDG",
  Ruth: "RUT",
  "1 Samuel": "1SA",
  "2 Samuel": "2SA",
  "1 Kings": "1KI",
  "2 Kings": "2KI",
  "1 Chronicles": "1CH",
  "2 Chronicles": "2CH",
  Ezra: "EZR",
  Nehemiah: "NEH",
  Esther: "EST",
  Job: "JOB",
  Psalms: "PSA",
  Psalm: "PSA",
  Proverbs: "PRO",
  Ecclesiastes: "ECC",
  "Song of Solomon": "SNG",
  "Song of Songs": "SNG",
  Canticles: "SNG",
  Isaiah: "ISA",
  Jeremiah: "JER",
  Lamentations: "LAM",
  Ezekiel: "EZK",
  Daniel: "DAN",
  Hosea: "HOS",
  Joel: "JOL",
  Amos: "AMO",
  Obadiah: "OBA",
  Jonah: "JON",
  Micah: "MIC",
  Nahum: "NAM",
  Habakkuk: "HAB",
  Zephaniah: "ZEP",
  Haggai: "HAG",
  Zechariah: "ZEC",
  Malachi: "MAL",
  Matthew: "MAT",
  Mark: "MRK",
  Luke: "LUK",
  John: "JHN",
  Acts: "ACT",
  Romans: "ROM",
  "1 Corinthians": "1CO",
  "2 Corinthians": "2CO",
  Galatians: "GAL",
  Ephesians: "EPH",
  Philippians: "PHP",
  Colossians: "COL",
  "1 Thessalonians": "1TH",
  "2 Thessalonians": "2TH",
  "1 Timothy": "1TI",
  "2 Timothy": "2TI",
  Titus: "TIT",
  Philemon: "PHM",
  Hebrews: "HEB",
  James: "JAS",
  "1 Peter": "1PE",
  "2 Peter": "2PE",
  "1 John": "1JN",
  "2 John": "2JN",
  "3 John": "3JN",
  Jude: "JUD",
  Revelation: "REV",
};

export function verseId(book: string, chapter: number, verse: number): string {
  return `${book}.${chapter}.${verse}`;
}

export function nodeVerseId(translation: string, book: string, chapter: number, verse: number): string {
  return `verse:${translation}:${verseId(book, chapter, verse)}`;
}

export function getBook(id: string): BookMeta | undefined {
  return BOOK_BY_ID[id.toUpperCase()];
}

export function isOt(bookId: string): boolean {
  return getBook(bookId)?.testament === "OT";
}
