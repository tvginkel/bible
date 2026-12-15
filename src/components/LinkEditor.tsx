"use client";

import { useState } from "react";

type Props = {
  initialVerseIds: string[];
  initialSelection: string;
};

export function LinkEditor({ initialVerseIds, initialSelection }: Props) {
  const [status, setStatus] = useState<string | null>(null);
  const [verseIds, setVerseIds] = useState(initialVerseIds.join(", "));
  const [targetVerse, setTargetVerse] = useState("");
  const [entityKind, setEntityKind] = useState<"person" | "place" | "event">("person");
  const [entityName, setEntityName] = useState("");
  const [noteBody, setNoteBody] = useState(initialSelection);
  const [mediaUrl, setMediaUrl] = useState("");
  const [certainty, setCertainty] = useState("probable");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [importJson, setImportJson] = useState("");

  const meta = () => ({
    certainty,
    date_start: dateStart || undefined,
    date_end: dateEnd || undefined,
    source: "link-editor",
  });

  const normalizeVerseId = (raw: string) => {
    const s = raw.trim();
    if (!s) return s;
    if (s.startsWith("verse:")) return s;
    // GEN.1.1 or GEN 1:1 → verse:WEB:GEN.1.1
    const m = s.match(/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/) || s.match(/^([1-3]?[A-Za-z]+)\s+(\d+):(\d+)$/);
    if (m) return `verse:WEB:${m[1].toUpperCase()}.${m[2]}.${m[3]}`;
    return s;
  };

  const firstVerse = () =>
    verseIds
      .split(",")
      .map((s) => normalizeVerseId(s))
      .filter(Boolean)[0];

  async function createEdge(payload: Record<string, unknown>) {
    setStatus("Saving…");
    const res = await fetch("/api/edges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(data.error || "Failed");
      return;
    }
    setStatus(`Saved edge ${data.id}`);
  }

  async function createRefersTo() {
    const from = firstVerse();
    if (!from || !targetVerse.trim()) {
      setStatus("Need source verse id and target verse id (e.g. verse:WEB:JHN.1.1)");
      return;
    }
    await createEdge({
      from_id: from,
      to_id: normalizeVerseId(targetVerse),
      type: "REFERS_TO",
      meta: meta(),
    });
  }

  async function createMentions() {
    const from = firstVerse();
    if (!from || !entityName.trim()) {
      setStatus("Need a verse id and entity name");
      return;
    }
    const entRes = await fetch("/api/entities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: entityKind, name: entityName.trim() }),
    });
    const ent = await entRes.json();
    if (!entRes.ok) {
      setStatus(ent.error || "Entity create failed");
      return;
    }
    await createEdge({ from_id: from, to_id: ent.id, type: "MENTIONS", meta: meta() });
  }

  async function createNote() {
    const from = firstVerse();
    if (!from || !noteBody.trim()) {
      setStatus("Need a verse id and note body");
      return;
    }
    const noteRes = await fetch("/api/entities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "note",
        title: "Note",
        body: noteBody,
        provenance: "link-editor",
      }),
    });
    const note = await noteRes.json();
    if (!noteRes.ok) {
      setStatus(note.error || "Note create failed");
      return;
    }
    await createEdge({ from_id: note.id, to_id: from, type: "ANNOTATES", meta: meta() });
  }

  async function createMedia() {
    const from = firstVerse();
    if (!from || !mediaUrl.trim()) {
      setStatus("Need a verse id and media URL");
      return;
    }
    const mediaRes = await fetch("/api/entities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "media", title: "Illustration", url: mediaUrl.trim() }),
    });
    const media = await mediaRes.json();
    if (!mediaRes.ok) {
      setStatus(media.error || "Media create failed");
      return;
    }
    await createEdge({ from_id: media.id, to_id: from, type: "ILLUSTRATES", meta: meta() });
  }

  async function importGraph() {
    setStatus("Importing…");
    const res = await fetch("/api/graph/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: importJson,
    });
    const data = await res.json().catch(() => ({}));
    setStatus(res.ok ? `Imported: ${JSON.stringify(data)}` : data.error || "Import failed");
  }

  const field = "w-full rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm";
  const label = "block text-sm font-medium";

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <label className={label}>Verse node id(s)</label>
        <input className={field} value={verseIds} onChange={(e) => setVerseIds(e.target.value)} placeholder="verse:WEB:GEN.1.1" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={label}>Certainty</label>
            <select className={field} value={certainty} onChange={(e) => setCertainty(e.target.value)}>
              <option value="certain">certain</option>
              <option value="probable">probable</option>
              <option value="possible">possible</option>
              <option value="uncertain">uncertain</option>
            </select>
          </div>
          <div>
            <label className={label}>Date start</label>
            <input className={field} value={dateStart} onChange={(e) => setDateStart(e.target.value)} placeholder="-586" />
          </div>
          <div>
            <label className={label}>Date end</label>
            <input className={field} value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} placeholder="-586" />
          </div>
        </div>
      </section>

      <section className="space-y-3 border-t border-[var(--border)] pt-6">
        <h2 className="text-xl font-semibold">Cross-reference (REFERS_TO)</h2>
        <input className={field} value={targetVerse} onChange={(e) => setTargetVerse(e.target.value)} placeholder="verse:WEB:JHN.1.1" />
        <button type="button" onClick={createRefersTo} className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm text-[var(--bg-elevated)]">
          Create cross-ref
        </button>
      </section>

      <section className="space-y-3 border-t border-[var(--border)] pt-6">
        <h2 className="text-xl font-semibold">Mention person / place / event</h2>
        <div className="flex flex-wrap gap-3">
          <select className={field + " sm:w-auto"} value={entityKind} onChange={(e) => setEntityKind(e.target.value as typeof entityKind)}>
            <option value="person">person</option>
            <option value="place">place</option>
            <option value="event">event</option>
          </select>
          <input className={field + " flex-1"} value={entityName} onChange={(e) => setEntityName(e.target.value)} placeholder="Name" />
        </div>
        <button type="button" onClick={createMentions} className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm text-[var(--bg-elevated)]">
          Create MENTIONS
        </button>
      </section>

      <section className="space-y-3 border-t border-[var(--border)] pt-6">
        <h2 className="text-xl font-semibold">Note (ANNOTATES)</h2>
        <textarea className={field} rows={4} value={noteBody} onChange={(e) => setNoteBody(e.target.value)} />
        <button type="button" onClick={createNote} className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm text-[var(--bg-elevated)]">
          Save note
        </button>
      </section>

      <section className="space-y-3 border-t border-[var(--border)] pt-6">
        <h2 className="text-xl font-semibold">Media (ILLUSTRATES)</h2>
        <input className={field} value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="https://…" />
        <button type="button" onClick={createMedia} className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm text-[var(--bg-elevated)]">
          Attach media
        </button>
      </section>

      <section className="space-y-3 border-t border-[var(--border)] pt-6">
        <h2 className="text-xl font-semibold">Graph import / export</h2>
        <p className="text-sm text-[var(--muted)]">
          <a href="/api/graph/export">Download export JSON</a>
        </p>
        <textarea className={field} rows={6} value={importJson} onChange={(e) => setImportJson(e.target.value)} placeholder="Paste graph JSON…" />
        <button type="button" onClick={importGraph} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm">
          Import JSON
        </button>
      </section>

      {status ? <p className="text-sm text-[var(--muted)]">{status}</p> : null}
    </div>
  );
}
