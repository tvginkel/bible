import Link from "next/link";
import { notFound } from "next/navigation";
import { query } from "@/lib/db/client";

export const dynamic = "force-dynamic";

type Params = { kind: string; id: string };

export default async function EntityPage({ params }: { params: Promise<Params> }) {
  const { kind, id } = await params;
  if (!["person", "place", "event"].includes(kind)) notFound();

  const table = kind === "person" ? "people" : kind === "place" ? "places" : "events";
  const { rows } = await query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
  const entity = rows[0];
  if (!entity) notFound();

  const { rows: edges } = await query(
    `SELECT * FROM edges WHERE from_id = $1 OR to_id = $1 ORDER BY created_at DESC`,
    [id],
  );

  const relatedIds = Array.from(
    new Set(edges.flatMap((e) => [e.from_id as string, e.to_id as string]).filter((x) => x !== id)),
  );

  const verseIds = relatedIds.filter((x) => x.startsWith("verse:"));
  const otherIds = relatedIds.filter((x) => !x.startsWith("verse:"));

  let verses: { id: string; book: string; chapter: number; verse: number; text: string; translation: string }[] =
    [];
  if (verseIds.length) {
    const r = await query<{
      id: string;
      book: string;
      chapter: number;
      verse: number;
      text: string;
      translation: string;
    }>(`SELECT id, book, chapter, verse, text, translation FROM verses WHERE id = ANY($1::text[])`, [
      verseIds,
    ]);
    verses = r.rows;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-wider text-[var(--muted)]">{kind}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{entity.name as string}</h1>
        {entity.summary ? <p className="mt-2 text-[var(--muted)]">{entity.summary as string}</p> : null}
      </div>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Linked verses</h2>
        {verses.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">None yet.</p>
        ) : (
          <ul className="space-y-3">
            {verses.map((v) => (
              <li key={v.id} className="border-t border-[var(--border)] pt-2">
                <Link href={`/reader/${v.book}/${v.chapter}#v-${v.verse}`} className="font-medium hover:underline">
                  {v.book} {v.chapter}:{v.verse} ({v.translation})
                </Link>
                <p className="reader-text mt-1 text-[var(--muted)]">{v.text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Related entities / edges</h2>
        <ul className="space-y-1 text-sm">
          {edges.map((e) => (
            <li key={e.id as string}>
              <code>{e.type as string}</code> · {e.from_id as string} → {e.to_id as string}
            </li>
          ))}
          {otherIds.map((oid) => (
            <li key={oid}>
              {oid.startsWith("person:") || oid.startsWith("place:") || oid.startsWith("event:") ? (
                <Link href={`/entities/${oid.split(":")[0]}/${oid}`}>{oid}</Link>
              ) : (
                oid
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
