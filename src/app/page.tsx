import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Public-domain study</p>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-[var(--fg)] sm:text-5xl">
          Bible Study
        </h1>
        <p className="max-w-xl text-lg text-[var(--muted)]">
          Read freely available translations, study original-language words, and author a living
          knowledge graph of people, places, events, and notes.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/reader"
            className="rounded-md bg-[var(--accent)] px-4 py-2 text-[var(--bg-elevated)] no-underline"
          >
            Open reader
          </Link>
          <Link
            href="/links"
            className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 text-[var(--fg)] no-underline"
          >
            Link editor
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["Reader", "Books → chapters → verses with voice playback"],
          ["Word study", "Right-click for Hebrew/Greek, Strong’s, and parallels"],
          ["Graph", "Cross-refs, entities, notes, media — exportable JSON"],
        ].map(([title, body]) => (
          <div key={title} className="border-t border-[var(--border)] pt-3">
            <h2 className="font-medium">{title}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
