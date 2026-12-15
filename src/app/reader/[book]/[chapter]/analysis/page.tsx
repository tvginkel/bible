import Link from "next/link";
import { notFound } from "next/navigation";
import { getChapterAnalysis } from "@/lib/background/chapters";
import { getBook } from "@/lib/books/canon";

export default async function ChapterAnalysisPage({
  params,
}: {
  params: Promise<{ book: string; chapter: string }>;
}) {
  const { book: bookParam, chapter: chapterParam } = await params;
  const book = getBook(bookParam);
  const chapter = Number(chapterParam);
  if (!book || !Number.isFinite(chapter) || chapter < 1) notFound();

  const analysis = getChapterAnalysis(book.id, chapter);
  const sections = [
    ["Overview", analysis.overview],
    ["Historical setting", analysis.historicalSetting],
    ["Structure / content", analysis.structure],
    ["Key themes", analysis.keyThemes],
    ["Theological significance", analysis.theologicalSignificance],
  ] as const;

  return (
    <div className="space-y-6">
      <p className="text-sm text-[var(--muted)]">
        <Link href="/reader" className="no-underline hover:underline">
          Reader
        </Link>
        {" · "}
        <Link href={`/reader/${book.id}`} className="no-underline hover:underline">
          {book.name}
        </Link>
        {" · "}
        <Link href={`/reader/${book.id}/${chapter}`} className="no-underline hover:underline">
          Chapter {chapter}
        </Link>
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">
        {book.name} {chapter} — analysis
      </h1>
      {sections.map(([title, body]) => (
        <section key={title} className="space-y-2 border-t border-[var(--border)] pt-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="whitespace-pre-wrap text-[var(--muted)]">{body}</p>
        </section>
      ))}
    </div>
  );
}
