"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import type { Verse } from "@/lib/db/types";
import { StudyPanel } from "./StudyPanel";
import { useVoice } from "./VoiceProvider";

type Props = {
  bookId: string;
  bookName: string;
  chapter: number;
  verses: Verse[];
};

type StudyTarget = { verse: number; word: string };

export function ChapterReader({ bookId, bookName, chapter, verses }: Props) {
  const { startFrom, current, status } = useVoice();
  const [selectionText, setSelectionText] = useState("");
  const [anchorVerse, setAnchorVerse] = useState<number | null>(null);
  const [study, setStudy] = useState<StudyTarget | null>(null);
  const dragRef = useRef(false);

  const onMouseDown = useCallback(() => {
    dragRef.current = false;
  }, []);

  const onMouseMove = useCallback(() => {
    dragRef.current = true;
  }, []);

  const onMouseUp = useCallback(() => {
    const sel = window.getSelection();
    const text = sel?.toString().trim() ?? "";
    setSelectionText(text);
  }, []);

  const selectedVerseIds =
    anchorVerse == null
      ? ([] as string[])
      : verses.filter((x) => x.verse === anchorVerse).map((x) => x.id);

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
          {selectionText || anchorVerse ? (
            <button
              type="button"
              className="rounded border border-[var(--border)] px-2 py-1"
              onClick={() => {
                const word = (selectionText.split(/\s+/)[0] || "").replace(/[^A-Za-z']/g, "");
                setStudy({ verse: anchorVerse || verses[0]?.verse || 1, word });
              }}
            >
              Study selection
            </button>
          ) : null}
        </div>
      )}

      <div
        className="reader-text space-y-3"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
      >
        {verses.map((v) => {
          const active =
            status !== "idle" &&
            current?.book === bookId &&
            current.chapter === chapter &&
            current.verse === v.verse;
          return (
            <p
              key={v.id}
              id={`v-${v.verse}`}
              data-verse={v.verse}
              data-book={bookId}
              className={`cursor-text rounded px-1 -mx-1 transition-colors ${
                active
                  ? "bg-[var(--accent-soft)]"
                  : anchorVerse === v.verse
                    ? "bg-[color-mix(in_oklab,var(--accent-soft)_55%,transparent)]"
                    : ""
              }`}
              onClick={() => {
                setAnchorVerse(v.verse);
                if (!dragRef.current && !window.getSelection()?.toString().trim()) {
                  void startFrom({ book: bookId, chapter, verse: v.verse });
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                setAnchorVerse(v.verse);
                const sel = window.getSelection()?.toString().trim() || "";
                let word = sel.split(/\s+/)[0] || "";
                if (!word) {
                  // Pick word under cursor from verse text
                  const target = e.target as HTMLElement;
                  const full = target.textContent || v.text;
                  word = full.split(/\s+/).find((w) => /[A-Za-z]/.test(w)) || "";
                }
                word = word.replace(/[^A-Za-z']/g, "");
                setStudy({ verse: v.verse, word });
              }}
            >
              <sup className="mr-2 select-none text-xs font-semibold text-[var(--muted)]">{v.verse}</sup>
              <span>{v.text}</span>
            </p>
          );
        })}
      </div>

      <p className="text-xs text-[var(--muted)]">
        Click a verse to listen. Drag to select for links. Right-click a word or selection for the
        study panel. ({bookName} {chapter})
      </p>

      {study ? (
        <StudyPanel
          book={bookId}
          chapter={chapter}
          verse={study.verse}
          word={study.word}
          onClose={() => setStudy(null)}
        />
      ) : null}
    </div>
  );
}
