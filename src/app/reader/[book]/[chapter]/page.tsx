import Link from "next/link";
import { notFound } from "next/navigation";
import { ChapterReader } from "@/components/ChapterReader";
import { ListenButton } from "@/components/ListenButton";
import { getBook } from "@/lib/books/canon";
import { getChapterVerses } from "@/lib/db/verses";

export const dynamic = "force-dynamic";

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ book: string; chapter: string }>;
}) {
  const { book: bookParam, chapter: chapterParam } = await params;
  const book = getBook(bookParam);
  const chapter = Number(chapterParam);
  if (!book || !Number.isFinite(chapter) || chapter < 1) notFound();

  let verses: Awaited<ReturnType<typeof getChapterVerses>> = [];
  try {
    verses = await getChapterVerses(book.id, chapter);
  } catch {
    verses = [];
  }

  const prev =
    chapter > 1
      ? { href: `/reader/${book.id}/${chapter - 1}`, label: `Chapter ${chapter - 1}` }
      : null;
  const next =
    chapter < book.chapters
      ? { href: `/reader/${book.id}/${chapter + 1}`, label: `Chapter ${chapter + 1}` }
      : null;

  return (
    <div className="space-y-6 pb-28">
      <div className="space-y-2">
        <p className="text-sm text-[var(--muted)]">
          <Link href="/reader" className="no-underline hover:underline">
            Reader
          </Link>
          {" · "}
          <Link href={`/reader/${book.id}`} className="no-underline hover:underline">
            {book.name}
          </Link>
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">
              {book.name} {chapter}
            </h1>
            <ListenButton book={book.id} chapter={chapter} label="Listen from here" />
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <Link href={`/reader/${book.id}/background`} className="hover:underline">
              Book background
            </Link>
            <Link href={`/reader/${book.id}/${chapter}/analysis`} className="hover:underline">
              Chapter analysis
            </Link>
          </div>
        </div>
      </div>

      {verses.length === 0 ? (
        <p className="text-[var(--muted)]">
          No verses loaded for this chapter. Run <code>npm run import:web</code>.
        </p>
      ) : (
        <ChapterReader bookId={book.id} bookName={book.name} chapter={chapter} verses={verses} />
      )}

      <nav className="flex justify-between text-sm">
        {prev ? (
          <Link href={prev.href} className="hover:underline">
            ← {prev.label}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={next.href} className="hover:underline">
            {next.label} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
