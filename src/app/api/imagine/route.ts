import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { imagePrompt, mood, colorPalette } = await req.json();

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Missing API key" }, { status: 500 });

  // Since we can't call DALL-E/Stability here without extra keys,
  // we use Claude to generate a rich SVG dreamscape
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
        max_tokens: 4096,
        messages: [{
          role: "user",
          content: `Create a stunning, highly artistic SVG dreamscape illustration (800x600 viewBox) for this dream vision:

"${imagePrompt}"

Mood: ${mood}
Color palette inspiration: ${colorPalette?.join(", ")}

Requirements:
- Use ONLY valid SVG elements: defs, linearGradient, radialGradient, filter (feGaussianBlur, feTurbulence, feDisplacementMap, feColorMatrix, feBlend, feComposite, feMorphology), path, circle, ellipse, rect, polygon, polyline, g, use, symbol, clipPath, mask
- Create an atmospheric, surrealist composition with layered depth
- Use complex gradients for an oil-painting effect
- Add SVG filters for glow, blur, and distortion effects
- Multiple layered shapes to create depth and atmosphere
- Rich, complex paths for organic shapes (clouds, smoke, terrain)
- Absolutely NO text elements, NO foreignObject, NO image elements, NO script elements
- Make it visually stunning — this is fine art, not a diagram
- The SVG should be self-contained with width="800" height="600" viewBox="0 0 800 600"
- Use the provided color palette as primary colors, add complementary shades

Return ONLY the raw SVG code starting with <svg and ending with </svg>. No explanation, no markdown.`
        }]
      })
    });

    const data = await res.json();
    let svgText = data.content[0].text.trim();

    // Clean up any markdown if present
    svgText = svgText.replace(/^```svg\n?/, "").replace(/^```\n?/, "").replace(/\n?```$/, "").trim();

    // Validate it starts with <svg
    if (!svgText.startsWith("<svg")) {
      const svgStart = svgText.indexOf("<svg");
      if (svgStart !== -1) svgText = svgText.slice(svgStart);
    }

    return NextResponse.json({ svg: svgText });
  } catch (e) {
    console.error(e);
    // Fallback atmospheric SVG
    const fallback = `<svg width="800" height="600" viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#1a0a3e"/>
      <stop offset="60%" stop-color="#0a0518"/>
      <stop offset="100%" stop-color="#000008"/>
    </radialGradient>
    <radialGradient id="glow1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7b2fff" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#7b2fff" stop-opacity="0"/>
    </radialGradient>
    <filter id="blur1"><feGaussianBlur stdDeviation="20"/></filter>
    <filter id="blur2"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="glow"><feGaussianBlur stdDeviation="4" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter>
  </defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <ellipse cx="400" cy="280" rx="280" ry="180" fill="url(#glow1)" filter="url(#blur1)"/>
  <ellipse cx="200" cy="450" rx="200" ry="120" fill="#2a0a5e" fill-opacity="0.5" filter="url(#blur1)"/>
  <ellipse cx="600" cy="400" rx="180" ry="100" fill="#1a0a4e" fill-opacity="0.4" filter="url(#blur1)"/>
  <circle cx="400" cy="200" r="60" fill="#9d4edd" fill-opacity="0.15" filter="url(#blur2)"/>
  <circle cx="400" cy="200" r="30" fill="#c77dff" fill-opacity="0.3" filter="url(#blur2)"/>
  <circle cx="400" cy="200" r="10" fill="#e0aaff" fill-opacity="0.8"/>
  <path d="M100,500 Q200,350 300,420 Q400,490 500,380 Q600,270 700,350 L700,600 L100,600 Z" fill="#0d0520" fill-opacity="0.9"/>
  <path d="M0,480 Q100,420 200,460 Q300,500 400,440 Q500,380 600,420 Q700,460 800,400 L800,600 L0,600 Z" fill="#080310" fill-opacity="0.95"/>
</svg>`;
    return NextResponse.json({ svg: fallback });
  }
}
