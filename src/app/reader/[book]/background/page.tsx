import Link from "next/link";
import { notFound } from "next/navigation";
import { getBook } from "@/lib/books/canon";
import { getBookBackground } from "@/lib/background/books";

export default async function BookBackgroundPage({
  params,
}: {
  params: Promise<{ book: string }>;
}) {
  const { book: bookParam } = await params;
  const book = getBook(bookParam);
  if (!book) notFound();
  const bg = getBookBackground(book.id);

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
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">{book.name} — background</h1>
      <dl className="grid gap-4 sm:grid-cols-2">
        {(
          [
            ["Author", bg.author],
            ["Date", bg.date],
            ["Location", bg.location],
            ["Audience", bg.audience],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm font-medium text-[var(--muted)]">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {(
        [
          ["Historical situation", bg.historicalSituation],
          ["Overview", bg.overview],
          ["Outline", bg.outline],
          ["Themes", bg.themes],
        ] as const
      ).map(([title, body]) => (
        <section key={title} className="space-y-2 border-t border-[var(--border)] pt-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="whitespace-pre-wrap text-[var(--muted)]">{body}</p>
        </section>
      ))}
    </div>
  );
}
