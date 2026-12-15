"use client";

import { useEffect, useState } from "react";

type StudyPayload = {
  book: string;
  chapter: number;
  verse: number;
  word: string | null;
  originalLanguage: string;
  originalTranslation: string;
  originalText: string;
  parallels: { translation: string; text: string }[];
  primaryLemma: {
    number: string;
    lemma: string | null;
    transliteration: string | null;
    gloss: string | null;
    definition: string | null;
    language: string | null;
  } | null;
  similarLemmas: { number: string; lemma: string; gloss: string | null; language: string }[];
  summary: string;
  cultural: { id: string; title: string; body: string }[];
  wordBreakdown: { english: string; strongs: string; lemma: string | null; gloss: string | null }[];
  error?: string;
};

type Props = {
  book: string;
  chapter: number;
  verse: number;
  word: string;
  onClose: () => void;
};

export function StudyPanel({ book, chapter, verse, word, onClose }: Props) {
  const [data, setData] = useState<StudyPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [showWEB, setShowWEB] = useState(true);
  const [showKJV, setShowKJV] = useState(true);
  const [showASV, setShowASV] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({
      book,
      chapter: String(chapter),
      verse: String(verse),
      word,
    });
    fetch(`/api/word-study?${params}`)
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err) => {
        if (!cancelled) setData({ error: String(err) } as StudyPayload);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [book, chapter, verse, word]);

  return (
    <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--bg-elevated)] shadow-xl">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
        <div>
          <h2 className="font-semibold">Word study</h2>
          <p className="text-xs text-[var(--muted)]">
            {book} {chapter}:{verse}
            {word ? ` · “${word}”` : ""}
          </p>
        </div>
        <button type="button" onClick={onClose} className="rounded-md px-2 py-1 text-sm hover:bg-[var(--accent-soft)]">
          Close
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4 text-sm">
        {loading ? <p className="text-[var(--muted)]">Loading…</p> : null}
        {data?.error ? <p className="text-red-700">{data.error}</p> : null}

        {data && !data.error ? (
          <>
            <section className="space-y-2">
              <h3 className="font-semibold">
                Original ({data.originalLanguage === "hebrew" ? "Hebrew WLC" : "Greek TR"})
              </h3>
              <p
                className="reader-text rounded-md border border-[var(--border)] bg-[var(--bg)] p-3"
                dir={data.originalLanguage === "hebrew" ? "rtl" : "ltr"}
                lang={data.originalLanguage === "hebrew" ? "he" : "el"}
              >
                {data.originalText || "Original text not imported for this verse."}
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-semibold">English parallels</h3>
              <div className="flex flex-wrap gap-3 text-xs">
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={showWEB} onChange={(e) => setShowWEB(e.target.checked)} /> WEB
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={showKJV} onChange={(e) => setShowKJV(e.target.checked)} /> KJV
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={showASV} onChange={(e) => setShowASV(e.target.checked)} /> ASV
                </label>
              </div>
              <ul className="space-y-2">
                {data.parallels
                  .filter(
                    (p) =>
                      (p.translation === "WEB" && showWEB) ||
                      (p.translation === "KJV" && showKJV) ||
                      (p.translation === "ASV" && showASV),
                  )
                  .map((p) => (
                    <li key={p.translation} className="border-t border-[var(--border)] pt-2">
                      <span className="text-xs font-semibold text-[var(--muted)]">{p.translation}</span>
                      <p className="mt-1">{p.text}</p>
                    </li>
                  ))}
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-semibold">Strong’s / lemma</h3>
              {data.primaryLemma ? (
                <div className="space-y-1 rounded-md border border-[var(--border)] bg-[var(--bg)] p-3">
                  <p>
                    <span className="font-mono text-xs">{data.primaryLemma.number}</span>{" "}
                    <span className="text-lg" dir="auto">
                      {data.primaryLemma.lemma}
                    </span>
                    {data.primaryLemma.transliteration ? (
                      <span className="text-[var(--muted)]"> · {data.primaryLemma.transliteration}</span>
                    ) : null}
                  </p>
                  <p>
                    <span className="text-xs uppercase tracking-wide text-[var(--muted)]">English options</span>
                    <br />
                    {data.primaryLemma.gloss || "—"}
                  </p>
                  {data.primaryLemma.definition ? (
                    <p className="text-[var(--muted)]">{data.primaryLemma.definition}</p>
                  ) : null}
                </div>
              ) : (
                <p className="text-[var(--muted)]">No Strong’s alignment for this selection.</p>
              )}
            </section>

            {data.similarLemmas?.length ? (
              <section className="space-y-2">
                <h3 className="font-semibold">Similar original-language words</h3>
                <ul className="space-y-2">
                  {data.similarLemmas.slice(0, 12).map((s) => (
                    <li key={s.number} className="border-t border-[var(--border)] pt-2">
                      <span className="font-mono text-xs">{s.number}</span>{" "}
                      <span dir="auto">{s.lemma}</span>
                      <div className="text-[var(--muted)]">{s.gloss}</div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {data.wordBreakdown?.length ? (
              <section className="space-y-2">
                <h3 className="font-semibold">Word-by-word (this verse)</h3>
                <ul className="space-y-1">
                  {data.wordBreakdown.slice(0, 40).map((w, i) => (
                    <li key={`${w.english}-${w.strongs}-${i}`} className="flex flex-wrap gap-2">
                      <span className="font-medium">{w.english}</span>
                      <span className="font-mono text-xs text-[var(--muted)]">{w.strongs}</span>
                      <span dir="auto">{w.lemma}</span>
                      <span className="text-[var(--muted)]">{w.gloss}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section className="space-y-2">
              <h3 className="font-semibold">Summary</h3>
              <p className="whitespace-pre-wrap text-[var(--muted)]">{data.summary}</p>
            </section>

            <section className="space-y-2">
              <h3 className="font-semibold">Cultural background</h3>
              {data.cultural?.length ? (
                data.cultural.map((c) => (
                  <div key={c.id} className="border-t border-[var(--border)] pt-2">
                    <h4 className="font-medium">{c.title}</h4>
                    <p className="mt-1 text-[var(--muted)]">{c.body}</p>
                  </div>
                ))
              ) : (
                <p className="text-[var(--muted)]">No curated cultural note matched this selection.</p>
              )}
            </section>
          </>
        ) : null}
      </div>
    </aside>
  );
}
