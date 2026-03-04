import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { dream } = await req.json();
  if (!dream) return NextResponse.json({ error: "No dream provided" }, { status: 400 });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Missing API key" }, { status: 500 });

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        messages: [{
          role: "user",
          content: `You are an expert dream analyst drawing from Jungian psychology, mythology, and esoteric traditions.

Analyze this dream and respond ONLY with a valid JSON object — no markdown, no backticks:
{
  "title": "a poetic 3-5 word dream title",
  "archetype": "the dominant Jungian archetype (e.g. The Shadow, The Anima, The Self, The Trickster)",
  "symbols": [
    { "symbol": "object or element", "meaning": "one sentence esoteric meaning" },
    { "symbol": "...", "meaning": "..." },
    { "symbol": "...", "meaning": "..." }
  ],
  "coreMessage": "2-3 sentence poetic interpretation of the dream's deepest meaning",
  "imagePrompt": "A highly detailed surrealist oil painting prompt for this dream: [describe visual scene, atmosphere, lighting, style — cinematic, dreamlike, dark luxury aesthetic. No text, no people's faces clearly visible. Max 120 words.]",
  "mood": "one word: ethereal | ominous | transcendent | liminal | ecstatic | melancholic | primordial",
  "colorPalette": ["#hexcolor1", "#hexcolor2", "#hexcolor3"]
}

Dream: "${dream.slice(0, 1500)}"`
        }]
      })
    });

    const data = await res.json();
    const text = data.content[0].text.trim();
    const parsed = JSON.parse(text);
    return NextResponse.json(parsed);
  } catch (e) {
    console.error(e);
    return NextResponse.json({
      title: "Veil of the Unknown",
      archetype: "The Shadow",
      symbols: [
        { symbol: "Darkness", meaning: "The uncharted territories of your subconscious mind." },
        { symbol: "Journey", meaning: "Transformation and the passage through inner thresholds." },
        { symbol: "Light", meaning: "Emerging consciousness and the search for truth." }
      ],
      coreMessage: "Your dream speaks of a profound inner journey. The symbols converge on a single truth: you are at a threshold between who you were and who you are becoming.",
      imagePrompt: "Surrealist oil painting of a luminous doorway in infinite darkness, tendrils of smoke and light interweaving, deep teal and obsidian tones, cinematic atmosphere",
      mood: "liminal",
      colorPalette: ["#1a0a2e", "#4a1a6e", "#9d4edd"]
    });
  }
}
