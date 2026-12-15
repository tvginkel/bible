import { LinkEditor } from "@/components/LinkEditor";

export const dynamic = "force-dynamic";

export default async function LinksPage({
  searchParams,
}: {
  searchParams: Promise<{ verses?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const verseIds = (sp.verses ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Link editor</h1>
        <p className="mt-1 text-[var(--muted)]">
          Create cross-references, people/places/events, notes, and media links with provenance.
        </p>
      </div>
      <LinkEditor initialVerseIds={verseIds} initialSelection={sp.q ?? ""} />
    </div>
  );
}
