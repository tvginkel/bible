"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { VoiceStatus, VoiceVerse } from "@/lib/voice/types";

type StartArgs = {
  book: string;
  chapter?: number;
  verse?: number;
  translation?: string;
};

type VoiceContextValue = {
  status: VoiceStatus;
  rate: number;
  current: VoiceVerse | null;
  queueLength: number;
  setRate: (rate: number) => void;
  startFrom: (args: StartArgs) => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
};

const VoiceContext = createContext<VoiceContextValue | null>(null);

export function useVoice() {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error("useVoice must be used within VoiceProvider");
  return ctx;
}

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [rate, setRateState] = useState(1);
  const [current, setCurrent] = useState<VoiceVerse | null>(null);
  const [queueLength, setQueueLength] = useState(0);

  const queueRef = useRef<VoiceVerse[]>([]);
  const indexRef = useRef(0);
  const statusRef = useRef<VoiceStatus>("idle");
  const rateRef = useRef(1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
  }, []);

  const speakNext = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    if (statusRef.current === "paused") return;

    const q = queueRef.current;
    const i = indexRef.current;
    if (i >= q.length) {
      setStatus("idle");
      setCurrent(null);
      setQueueLength(0);
      return;
    }

    const item = q[i];
    setCurrent(item);
    setQueueLength(q.length - i);

    const u = new SpeechSynthesisUtterance(item.text);
    u.rate = rateRef.current;
    u.onend = () => {
      if (statusRef.current === "paused") return;
      indexRef.current += 1;
      speakNext();
    };
    u.onerror = () => {
      if (statusRef.current === "paused") return;
      indexRef.current += 1;
      speakNext();
    };
    utteranceRef.current = u;
    setStatus("playing");
    window.speechSynthesis.speak(u);
  }, []);

  const startFrom = useCallback(
    async ({ book, chapter = 1, verse = 1, translation }: StartArgs) => {
      stopSpeech();
      const params = new URLSearchParams({
        book,
        chapter: String(chapter),
        verse: String(verse),
      });
      if (translation) params.set("translation", translation);
      const res = await fetch(`/api/verses/stream?${params}`);
      if (!res.ok) throw new Error("Failed to load verses for voice");
      const data = await res.json();
      const verses: VoiceVerse[] = (data.verses as { chapter: number; verse: number; text: string }[]).map(
        (v) => ({
          book,
          chapter: v.chapter,
          verse: v.verse,
          text: v.text,
        }),
      );
      queueRef.current = verses;
      indexRef.current = 0;
      setQueueLength(verses.length);
      statusRef.current = "playing";
      setStatus("playing");
      speakNext();
    },
    [speakNext, stopSpeech],
  );

  const pause = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    statusRef.current = "paused";
    setStatus("paused");
    window.speechSynthesis.pause();
  }, []);

  const resume = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    if (statusRef.current !== "paused") return;
    statusRef.current = "playing";
    setStatus("playing");
    // Some browsers resume poorly after pause; restart current utterance if needed
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    } else {
      speakNext();
    }
  }, [speakNext]);

  const stop = useCallback(() => {
    statusRef.current = "idle";
    queueRef.current = [];
    indexRef.current = 0;
    setQueueLength(0);
    setCurrent(null);
    setStatus("idle");
    stopSpeech();
  }, [stopSpeech]);

  const setRate = useCallback((r: number) => {
    rateRef.current = r;
    setRateState(r);
  }, []);

  useEffect(() => {
    return () => stopSpeech();
  }, [stopSpeech]);

  const value = useMemo(
    () => ({
      status,
      rate,
      current,
      queueLength,
      setRate,
      startFrom,
      pause,
      resume,
      stop,
    }),
    [status, rate, current, queueLength, setRate, startFrom, pause, resume, stop],
  );

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}
