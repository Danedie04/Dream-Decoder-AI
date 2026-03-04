# DreamDecoder 🌙

> Unveil the Language of Your Unconscious — AI-powered dream interpretation with cinematic 3D visuals

---

## ✨ Features

- **Animated glitch typography** — cinematic title with CSS glitch layers
- **3D floating frame** — Three.js frame with breathing animation, volumetric smoke, star particles
- **Interactive tilt** — hover the frame for parallax perspective tilt
- **AI symbol decoding** — Jungian archetypes, symbols, and esoteric meanings via Claude
- **AI dream visualization** — Claude generates a custom SVG dreamscape rendered inside the 3D frame
- **Mood-reactive lighting** — scene colors shift based on detected dream mood
- **Light flicker** — atmospheric light flicker for immersion
- **Luxury dark UI** — Cinzel typography, glassmorphic panels, animated scan lines

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| 3D Engine | Three.js (native) |
| AI | Claude API (`claude-sonnet-4`) |
| Styling | Inline CSS + CSS animations |
| Deploy | Vercel |

---

## 🚀 Deploy to Vercel in 3 Steps

### 1. Get your Anthropic API key
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an API key

### 2. Configure locally
```bash
git clone <your-repo>
cd dreamdecoder
npm install
cp .env.local.example .env.local
# Edit .env.local — add your ANTHROPIC_API_KEY
npm run dev
# Visit http://localhost:3000
```

### 3. Deploy

**Via Vercel CLI:**
```bash
npx vercel
# When prompted for environment variables, add ANTHROPIC_API_KEY
```

**Via Vercel Dashboard:**
1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) → Import repo
3. In **Environment Variables**, add:
   - `ANTHROPIC_API_KEY` = `sk-ant-...` (mark as sensitive/secret)
4. Click **Deploy** 🚀

---

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout + SEO metadata
│   ├── page.tsx                # SSR-safe dynamic import
│   └── api/
│       ├── decode/route.ts     # Claude: symbolic interpretation
│       └── imagine/route.ts    # Claude: SVG dreamscape generation
├── components/
│   └── DreamDecoder.tsx        # Full app UI (client component)
└── lib/
    ├── dreamScene.ts           # Three.js scene manager
    └── types.ts                # Types + mood color map
```

---

## 🎮 Usage

1. Type a description of your dream in the input field
2. Press **Decode** or hit **⌘↵**
3. Watch as Claude:
   - Identifies your dream's Jungian archetype
   - Decodes 3 core symbols and their esoteric meanings
   - Writes a poetic core message
   - Generates a custom SVG dreamscape displayed in the 3D frame
4. **Hover** the 3D frame to tilt and explore the dreamscape
5. Toggle between **Interpretation** and **Symbols** tabs

---

## 📝 Notes

- The app uses **Claude to generate SVG art** (not DALL-E/Stability AI) — so no additional image generation API keys are needed
- The API key is **server-side only** — never exposed to the browser
- Works without any database — purely stateless

---

## License

MIT
