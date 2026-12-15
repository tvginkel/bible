import Link from "next/link";
import { ListenButton } from "@/components/ListenButton";
import { BOOKS } from "@/lib/books/canon";
import { listBooksWithCounts } from "@/lib/db/verses";

export const dynamic = "force-dynamic";

export default async function ReaderIndexPage() {
  let counts: { book: string; chapters: number; verses: number }[] = [];
  let dbError: string | null = null;
  try {
    counts = await listBooksWithCounts();
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database unavailable";
  }
  const countMap = Object.fromEntries(counts.map((c) => [c.book, c]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Reader</h1>
        <p className="mt-1 text-[var(--muted)]">Choose a book to browse chapters and verses.</p>
      </div>

      {dbError ? (
        <p className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-sm text-[var(--muted)]">
          Database not ready yet ({dbError}). Run <code>npm run db:migrate</code> and{" "}
          <code>npm run import:web</code>.
        </p>
      ) : null}

      <div className="grid gap-8 sm:grid-cols-2">
        {(["OT", "NT"] as const).map((testament) => (
          <section key={testament}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
              {testament === "OT" ? "Old Testament" : "New Testament"}
            </h2>
            <ul className="space-y-1">
              {BOOKS.filter((b) => b.testament === testament).map((book) => {
                const c = countMap[book.id];
                return (
                  <li key={book.id} className="flex items-baseline justify-between gap-3">
                    <span className="flex items-baseline gap-2">
                      <Link href={`/reader/${book.id}`} className="font-medium no-underline hover:underline">
                        {book.name}
                      </Link>
                      <ListenButton book={book.id} label="Listen" className="text-xs text-[var(--accent)] underline-offset-2 hover:underline" />
                      <Link
                        href={`/reader/${book.id}/background`}
                        className="text-xs text-[var(--muted)] no-underline hover:underline"
                      >
                        background
                      </Link>
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      {c ? `${c.chapters} ch · ${c.verses} v` : "—"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
