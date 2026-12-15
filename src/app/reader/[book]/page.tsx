import Link from "next/link";
import { notFound } from "next/navigation";
import { getBook } from "@/lib/books/canon";
import { listChapters } from "@/lib/db/verses";

export const dynamic = "force-dynamic";

export default async function BookPage({ params }: { params: Promise<{ book: string }> }) {
  const { book: bookParam } = await params;
  const book = getBook(bookParam);
  if (!book) notFound();

  let chapters: number[] = [];
  try {
    chapters = await listChapters(book.id);
  } catch {
    chapters = Array.from({ length: book.chapters }, (_, i) => i + 1);
  }
  if (chapters.length === 0) {
    chapters = Array.from({ length: book.chapters }, (_, i) => i + 1);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm text-[var(--muted)]">
          <Link href="/reader" className="no-underline hover:underline">
            Reader
          </Link>
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">{book.name}</h1>
        <p className="text-[var(--muted)]">
          <Link href={`/reader/${book.id}/background`} className="hover:underline">
            Book background
          </Link>
        </p>
      </div>
      <ol className="flex flex-wrap gap-2">
        {chapters.map((ch) => (
          <li key={ch}>
            <Link
              href={`/reader/${book.id}/${ch}`}
              className="inline-flex min-w-10 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1 text-sm no-underline hover:border-[var(--accent)]"
            >
              {ch}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
