import { getBook } from "../../books/canon";
import { ezk21 } from "./ezk-21";
import type { ChapterAnalysis } from "./types";

const curated: Record<string, ChapterAnalysis> = {
  "EZK.21": ezk21,
};

function scaffold(bookId: string, chapter: number): ChapterAnalysis {
  const book = getBook(bookId);
  const name = book?.name ?? bookId;
  return {
    overview: `Scaffold overview for ${name} ${chapter}. Summarize the chapter’s main movement and how it fits the book.`,
    historicalSetting: `Place ${name} ${chapter} in its historical moment — empire, local politics, and the audience’s situation.`,
    structure: `Outline the major sections and content blocks of ${name} ${chapter}.`,
    keyThemes: `List the chapter’s recurring images, commands, promises, or warnings.`,
    theologicalSignificance: `Note what this chapter reveals about God, the covenant people, and the larger biblical story.`,
  };
}

export function getChapterAnalysis(bookId: string, chapter: number): ChapterAnalysis {
  const key = `${bookId.toUpperCase()}.${chapter}`;
  return curated[key] ?? scaffold(bookId, chapter);
}

export type { ChapterAnalysis };
