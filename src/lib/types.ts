export type DreamMood = "ethereal" | "ominous" | "transcendent" | "liminal" | "ecstatic" | "melancholic" | "primordial";

export interface DreamSymbol {
  symbol: string;
  meaning: string;
}

export interface DreamAnalysis {
  title: string;
  archetype: string;
  symbols: DreamSymbol[];
  coreMessage: string;
  imagePrompt: string;
  mood: DreamMood;
  colorPalette: string[];
}

export const MOOD_COLORS: Record<DreamMood, string> = {
  ethereal:      "#c77dff",
  ominous:       "#ff4040",
  transcendent:  "#69d0f5",
  liminal:       "#9d4edd",
  ecstatic:      "#ffd700",
  melancholic:   "#4a6fa5",
  primordial:    "#2d6a4f",
};
