"use client";

import { useState } from "react";
import { useVoice } from "./VoiceProvider";

type Props = {
  book: string;
  chapter?: number;
  verse?: number;
  label?: string;
  className?: string;
};

export function ListenButton({ book, chapter = 1, verse = 1, label = "Listen", className }: Props) {
  const { startFrom } = useVoice();
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      disabled={busy}
      className={
        className ||
        "rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1 text-sm hover:border-[var(--accent)]"
      }
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setBusy(true);
        try {
          await startFrom({ book, chapter, verse });
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? "…" : label}
    </button>
  );
}
