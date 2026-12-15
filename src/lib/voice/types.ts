export type VoiceVerse = {
  book: string;
  chapter: number;
  verse: number;
  text: string;
};

export type VoiceStatus = "idle" | "playing" | "paused";
