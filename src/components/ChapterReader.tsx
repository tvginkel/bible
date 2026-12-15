"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import type { Verse } from "@/lib/db/types";

type Props = {
  bookId: string;
  bookName: string;
  chapter: number;
  verses: Verse[];
};

export function ChapterReader({ bookId: _bookId, bookName, chapter, verses }: Props) {
  const [selectionText, setSelectionText] = useState("");
  const [anchorVerse, setAnchorVerse] = useState<number | null>(null);

  const onMouseUp = useCallback(() => {
    const sel = window.getSelection();
    const text = sel?.toString().trim() ?? "";
    setSelectionText(text);
  }, []);

  const selectedVerseIds = useMemo(() => {
    if (anchorVerse == null) return [] as string[];
    const v = verses.find((x) => x.verse === anchorVerse);
    return v ? [v.id] : [];
  }, [anchorVerse, verses]);

  return (
    <div className="space-y-4">
      {(selectionText || selectedVerseIds.length > 0) && (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm">
          <span className="text-[var(--muted)]">
            {selectionText
              ? `Selection: “${selectionText.slice(0, 80)}${selectionText.length > 80 ? "…" : ""}”`
              : `Verse ${anchorVerse}`}
          </span>
          <Link
            href={`/links?verses=${encodeURIComponent(selectedVerseIds.join(","))}&q=${encodeURIComponent(selectionText)}`}
            className="rounded bg-[var(--accent)] px-2 py-1 text-[var(--bg-elevated)] no-underline"
          >
            Open link editor
          </Link>
        </div>
      )}

      <div className="reader-text space-y-3" onMouseUp={onMouseUp}>
        {verses.map((v) => (
          <p
            key={v.id}
            id={`v-${v.verse}`}
            data-verse={v.verse}
            className={`cursor-text rounded px-1 -mx-1 ${anchorVerse === v.verse ? "bg-[var(--accent-soft)]" : ""}`}
            onClick={() => setAnchorVerse(v.verse)}
          >
            <sup className="mr-2 select-none text-xs font-semibold text-[var(--muted)]">{v.verse}</sup>
            <span>{v.text}</span>
          </p>
        ))}
      </div>

      <p className="text-xs text-[var(--muted)]">
        Tip: select text with the mouse, then open the link editor. Voice playback and right-click
        study land in later pushes. ({bookName} {chapter})
      </p>
    </div>
  );
}
