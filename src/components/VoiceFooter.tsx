"use client";

import { useVoice } from "./VoiceProvider";

export function VoiceFooter() {
  const { status, rate, current, queueLength, setRate, pause, resume, stop } = useVoice();

  if (status === "idle" && !current) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[color-mix(in_oklab,var(--bg-elevated)_94%,transparent)] backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3 text-sm">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">
            {current
              ? `${current.book} ${current.chapter}:${current.verse}`
              : "Voice reader"}
          </p>
          <p className="truncate text-xs text-[var(--muted)]">
            {status === "playing" ? "Playing" : status === "paused" ? "Paused" : "Stopped"}
            {queueLength > 0 ? ` · ${queueLength} left` : ""}
          </p>
        </div>
        <label className="flex items-center gap-2 text-[var(--muted)]">
          Speed
          <input
            type="range"
            min={0.7}
            max={1.6}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-24"
          />
          <span className="w-8 tabular-nums">{rate.toFixed(1)}×</span>
        </label>
        {status === "playing" ? (
          <button
            type="button"
            onClick={pause}
            className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5"
          >
            Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={resume}
            className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-[var(--bg-elevated)]"
          >
            Play
          </button>
        )}
        <button
          type="button"
          onClick={stop}
          className="rounded-md border border-[var(--border)] px-3 py-1.5"
        >
          Stop
        </button>
      </div>
    </div>
  );
}
