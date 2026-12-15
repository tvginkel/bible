import { getBook } from "../books/canon";
import { getBookBackground } from "../background/books";
import { getChapterAnalysis } from "../background/chapters";

/** Deterministic “AI-style” framing: book → chapter → verse focus. */
export function buildStudySummary(args: {
  book: string;
  chapter: number;
  verse: number;
  verseText: string;
  word?: string;
}): string {
  const book = getBook(args.book);
  const name = book?.name ?? args.book;
  const bg = getBookBackground(args.book);
  const ch = getChapterAnalysis(args.book, args.chapter);
  const focus = args.word
    ? `The selected word “${args.word}” sits inside this verse’s claim.`
    : "The selected passage sits inside this larger movement.";

  return [
    `Book framing — ${name}: ${bg.overview}`,
    `Chapter context — ${name} ${args.chapter}: ${ch.overview}`,
    `Focused verse — ${name} ${args.chapter}:${args.verse}: “${args.verseText}” ${focus}`,
  ].join("\n\n");
}
