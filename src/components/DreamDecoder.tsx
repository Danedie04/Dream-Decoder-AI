"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { DreamAnalysis, DreamMood, MOOD_COLORS } from "@/lib/types";
import { DreamScene } from "@/lib/dreamScene";

/* ─── Glitch Text ─────────────────────────────────────────────────────────── */
function GlitchTitle() {
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <style>{`
        @keyframes glitch1 {
          0%,94%,100% { clip-path:none; transform:none; }
          95% { clip-path:polygon(0 20%,100% 20%,100% 40%,0 40%); transform:translateX(-4px); }
          97% { clip-path:polygon(0 60%,100% 60%,100% 80%,0 80%); transform:translateX(3px); }
        }
        @keyframes glitch2 {
          0%,96%,100% { clip-path:none; transform:none; opacity:0; }
          97% { clip-path:polygon(0 30%,100% 30%,100% 50%,0 50%); transform:translateX(5px); opacity:0.7; }
          99% { clip-path:polygon(0 70%,100% 70%,100% 85%,0 85%); transform:translateX(-3px); opacity:0.5; }
        }
        @keyframes subtlePulse {
          0%,100% { opacity:1; }
          50% { opacity:0.92; }
        }
        @keyframes scanH {
          0% { top: -2px; }
          100% { top: 100%; }
        }
        @keyframes fadeSlideUp {
          from { opacity:0; transform:translateY(28px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity:0; }
          to   { opacity:1; }
        }
        @keyframes spinSlow {
          to { transform: rotate(360deg); }
        }
        @keyframes borderFlow {
          0%   { border-color: rgba(157,78,221,0.4); box-shadow: 0 0 20px rgba(157,78,221,0.1); }
          50%  { border-color: rgba(199,125,255,0.7); box-shadow: 0 0 35px rgba(157,78,221,0.25); }
          100% { border-color: rgba(157,78,221,0.4); box-shadow: 0 0 20px rgba(157,78,221,0.1); }
        }
        @keyframes symbolReveal {
          from { opacity:0; transform:translateX(-12px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes cardFloat {
          0%,100% { transform:translateY(0px); }
          50%      { transform:translateY(-4px); }
        }
        @keyframes runeRotate {
          to { transform: rotate(360deg); }
        }
        textarea::placeholder { color:rgba(157,78,221,0.35)!important; }
        textarea:focus { outline:none!important; }
        ::-webkit-scrollbar { width:3px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:rgba(157,78,221,0.4); border-radius:3px; }
        * { box-sizing:border-box; }
      `}</style>
      <h1 style={{
        fontFamily: "'Cinzel Decorative', 'Palatino Linotype', serif",
        fontSize: "clamp(2rem, 5vw, 3.8rem)",
        fontWeight: 900,
        letterSpacing: "0.25em",
        color: "#e8d5ff",
        margin: 0,
        animation: "subtlePulse 4s ease infinite",
        textShadow: "0 0 40px rgba(157,78,221,0.6), 0 0 80px rgba(157,78,221,0.2)",
        position: "relative",
      }}>
        DREAM<span style={{ color: "#c77dff" }}>DECODER</span>
      </h1>
      {/* Glitch layers */}
      <h1 aria-hidden style={{
        fontFamily: "'Cinzel Decorative', 'Palatino Linotype', serif",
        fontSize: "clamp(2rem, 5vw, 3.8rem)",
        fontWeight: 900,
        letterSpacing: "0.25em",
        color: "#ff4488",
        margin: 0,
        position: "absolute",
        top: 0, left: 0,
        animation: "glitch1 8s infinite",
        pointerEvents: "none",
      }}>
        DREAM<span style={{ color: "#ff88aa" }}>DECODER</span>
      </h1>
      <h1 aria-hidden style={{
        fontFamily: "'Cinzel Decorative', 'Palatino Linotype', serif",
        fontSize: "clamp(2rem, 5vw, 3.8rem)",
        fontWeight: 900,
        letterSpacing: "0.25em",
        color: "#44ffee",
        margin: 0,
        position: "absolute",
        top: 0, left: 0,
        opacity: 0,
        animation: "glitch2 8s infinite",
        pointerEvents: "none",
      }}>
        DREAM<span>DECODER</span>
      </h1>
    </div>
  );
}

/* ─── Loading Rune ────────────────────────────────────────────────────────── */
function LoadingRune({ color }: { color: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{
        width: 64, height: 64,
        border: `2px solid ${color}30`,
        borderTop: `2px solid ${color}`,
        borderRadius: "50%",
        animation: "spinSlow 1.2s linear infinite",
      }} />
      <div style={{ width: 40, height: 40, position: "absolute",
        border: `1px solid ${color}50`,
        borderBottom: `1px solid ${color}`,
        borderRadius: "50%",
        animation: "spinSlow 0.8s linear infinite reverse",
      }} />
    </div>
  );
}

/* ─── Symbol Card ─────────────────────────────────────────────────────────── */
function SymbolCard({ symbol, meaning, index, accentColor }: {
  symbol: string; meaning: string; index: number; accentColor: string;
}) {
  return (
    <div style={{
      display: "flex", gap: 14, alignItems: "flex-start",
      animation: `symbolReveal 0.5s ease ${index * 0.12}s both`,
    }}>
      <div style={{
        minWidth: 32, height: 32,
        border: `1px solid ${accentColor}60`,
        borderRadius: 4,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 12,
        color: accentColor,
        fontFamily: "'Cinzel', serif",
        background: `${accentColor}10`,
        flexShrink: 0,
      }}>
        {["◈", "◇", "⬡", "◉", "✦"][index % 5]}
      </div>
      <div>
        <div style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 11, letterSpacing: "0.2em",
          color: accentColor, marginBottom: 3,
          textTransform: "uppercase",
        }}>{symbol}</div>
        <div style={{
          fontFamily: "'IM Fell English', 'Georgia', serif",
          fontSize: 13, lineHeight: 1.6,
          color: "rgba(200,185,230,0.75)",
          fontStyle: "italic",
        }}>{meaning}</div>
      </div>
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────────────────────── */
export default function DreamDecoder() {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const sceneRef   = useRef<DreamScene | null>(null);
  const frameRef   = useRef<HTMLDivElement>(null);

  const [dreamText,   setDreamText]   = useState("");
  const [phase,       setPhase]       = useState<"idle"|"decoding"|"imagining"|"done">("idle");
  const [analysis,    setAnalysis]    = useState<DreamAnalysis | null>(null);
  const [svgContent,  setSvgContent]  = useState<string | null>(null);
  const [activeTab,   setActiveTab]   = useState<"symbols"|"message">("message");

  const accentColor = analysis?.mood
    ? MOOD_COLORS[analysis.mood as DreamMood] ?? "#9d4edd"
    : "#9d4edd";

  /* Init scene */
  useEffect(() => {
    if (!canvasRef.current) return;
    const scene = new DreamScene(canvasRef.current);
    sceneRef.current = scene;
    const onResize = () => scene.resize();
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); scene.destroy(); };
  }, []);

  /* Update scene mood */
  useEffect(() => {
    if (analysis?.mood && sceneRef.current) {
      const c = MOOD_COLORS[analysis.mood as DreamMood] ?? "#9d4edd";
      sceneRef.current.setMoodColor(c);
    }
  }, [analysis?.mood]);

  /* Load SVG into 3D frame */
  useEffect(() => {
    if (svgContent && sceneRef.current) {
      sceneRef.current.setDreamTexture(svgContent);
    }
  }, [svgContent]);

  /* Frame tilt */
  const handleFrameMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!frameRef.current || !sceneRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
    const ny = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
    sceneRef.current.setTilt(nx, ny);
  }, []);

  const handleFrameMouseLeave = useCallback(() => {
    sceneRef.current?.resetTilt();
  }, []);

  /* Submit dream */
  const handleDecode = useCallback(async () => {
    if (!dreamText.trim() || phase !== "idle") return;

    setPhase("decoding");
    setAnalysis(null);
    setSvgContent(null);

    try {
      // Step 1: Decode symbols
      const decodeRes = await fetch("/api/decode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dream: dreamText }),
      });
      const decoded: DreamAnalysis = await decodeRes.json();
      setAnalysis(decoded);

      // Step 2: Generate visual
      setPhase("imagining");
      const imagineRes = await fetch("/api/imagine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imagePrompt: decoded.imagePrompt,
          mood: decoded.mood,
          colorPalette: decoded.colorPalette,
        }),
      });
      const { svg } = await imagineRes.json();
      setSvgContent(svg);
      setPhase("done");
    } catch (e) {
      console.error(e);
      setPhase("idle");
    }
  }, [dreamText, phase]);

  const handleReset = () => {
    setPhase("idle");
    setAnalysis(null);
    setSvgContent(null);
    setDreamText("");
  };

  const isLoading = phase === "decoding" || phase === "imagining";

  return (
    <div style={{
      width: "100vw", height: "100vh",
      background: "#000008",
      overflow: "hidden",
      position: "relative",
      fontFamily: "system-ui",
    }}>
      {/* Google fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@400;600;700&family=IM+Fell+English:ital@0;1&family=Space+Mono&display=swap');
      `}</style>

      {/* Three.js canvas — full background */}
      <canvas
        ref={canvasRef}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />

      {/* Vignette overlay */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 30%, rgba(0,0,8,0.85) 100%)",
      }} />

      {/* Grain texture */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.04,
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
      }} />

      {/* ── LAYOUT ── */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center",
        padding: "28px 24px 24px",
        gap: 0,
        overflowY: "auto",
      }}>

        {/* Header */}
        <div style={{
          textAlign: "center", marginBottom: 28,
          animation: "fadeSlideUp 0.8s ease both",
        }}>
          <GlitchTitle />
          <p style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 11, letterSpacing: "0.35em",
            color: "rgba(157,78,221,0.6)",
            margin: "10px 0 0",
            textTransform: "uppercase",
          }}>
            UNVEIL THE LANGUAGE OF YOUR UNCONSCIOUS
          </p>
        </div>

        {/* Main content grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: phase === "done" ? "1fr 1fr" : "1fr",
          gap: 24,
          width: "100%",
          maxWidth: 1100,
          alignItems: "start",
          animation: "fadeIn 0.6s ease both",
        }}>

          {/* LEFT: 3D Frame + input */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* 3D Canvas frame wrapper — hover tilt zone */}
            <div
              ref={frameRef}
              onMouseMove={handleFrameMouseMove}
              onMouseLeave={handleFrameMouseLeave}
              style={{
                position: "relative",
                aspectRatio: "4/3",
                borderRadius: 4,
                overflow: "hidden",
                cursor: "crosshair",
                animation: "cardFloat 6s ease infinite",
              }}
            >
              {/* Canvas is behind everything — the frame is actually in Three.js */}
              {/* Loading overlay on frame */}
              {isLoading && (
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  background: "rgba(0,0,8,0.7)",
                  backdropFilter: "blur(4px)",
                  gap: 20, zIndex: 10,
                  animation: "fadeIn 0.3s ease",
                }}>
                  <LoadingRune color={accentColor} />
                  <div style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: 11, letterSpacing: "0.3em",
                    color: accentColor, opacity: 0.8,
                    textTransform: "uppercase",
                    marginTop: 50,
                  }}>
                    {phase === "decoding" ? "Reading the symbols…" : "Weaving the vision…"}
                  </div>
                </div>
              )}

              {/* Hover hint */}
              {phase === "done" && (
                <div style={{
                  position: "absolute", bottom: 10, right: 14,
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 9, letterSpacing: "0.15em",
                  color: `${accentColor}60`,
                  pointerEvents: "none",
                  textTransform: "uppercase",
                }}>
                  ↕ tilt to explore
                </div>
              )}
            </div>

            {/* Input panel */}
            {phase === "idle" && (
              <div style={{
                background: "rgba(10,5,25,0.75)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(157,78,221,0.25)",
                borderRadius: 12,
                padding: 20,
                animation: "borderFlow 4s ease infinite",
                position: "relative", overflow: "hidden",
              }}>
                {/* Scan line */}
                <div style={{
                  position: "absolute", left: 0, right: 0, height: 1,
                  background: "linear-gradient(to right, transparent, rgba(157,78,221,0.4), transparent)",
                  animation: "scanH 5s linear infinite",
                  pointerEvents: "none",
                }} />

                <div style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: 10, letterSpacing: "0.25em",
                  color: "rgba(157,78,221,0.7)", marginBottom: 12,
                  textTransform: "uppercase",
                }}>
                  ◈ Transcribe Your Dream
                </div>

                <textarea
                  value={dreamText}
                  onChange={e => setDreamText(e.target.value)}
                  onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handleDecode(); }}
                  placeholder="Describe what you saw, felt, and experienced… every detail carries meaning."
                  rows={5}
                  style={{
                    width: "100%",
                    background: "rgba(157,78,221,0.04)",
                    border: "1px solid rgba(157,78,221,0.2)",
                    borderRadius: 8,
                    color: "rgba(220,200,255,0.9)",
                    fontFamily: "'IM Fell English', Georgia, serif",
                    fontSize: 15, lineHeight: 1.8,
                    padding: "14px 16px",
                    resize: "vertical",
                    caretColor: "#c77dff",
                    marginBottom: 14,
                    fontStyle: "italic",
                  }}
                />

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 10, color: "rgba(157,78,221,0.4)", letterSpacing: "0.1em",
                  }}>
                    {dreamText.length > 0 ? `${dreamText.length} glyphs` : "⌘↵ to decode"}
                  </span>

                  <button
                    onClick={handleDecode}
                    disabled={!dreamText.trim()}
                    style={{
                      background: dreamText.trim()
                        ? "linear-gradient(135deg, rgba(157,78,221,0.25), rgba(123,47,255,0.15))"
                        : "rgba(157,78,221,0.05)",
                      border: `1px solid ${dreamText.trim() ? "rgba(157,78,221,0.6)" : "rgba(157,78,221,0.15)"}`,
                      borderRadius: 8,
                      color: dreamText.trim() ? "#c77dff" : "rgba(157,78,221,0.3)",
                      fontFamily: "'Cinzel', serif",
                      fontSize: 11, letterSpacing: "0.25em",
                      padding: "11px 28px",
                      cursor: dreamText.trim() ? "pointer" : "not-allowed",
                      textTransform: "uppercase",
                      boxShadow: dreamText.trim() ? "0 0 24px rgba(157,78,221,0.2)" : "none",
                      transition: "all 0.3s",
                    }}
                  >
                    Decode
                  </button>
                </div>
              </div>
            )}

            {/* Phase status when loading */}
            {isLoading && (
              <div style={{
                textAlign: "center",
                fontFamily: "'Cinzel', serif",
                fontSize: 10, letterSpacing: "0.3em",
                color: "rgba(157,78,221,0.5)",
                textTransform: "uppercase",
              }}>
                {Array.from(dreamText.slice(0, 40)).map((c, i) => (
                  <span key={i} style={{
                    opacity: 0.3 + Math.random() * 0.7,
                    color: i % 7 === 0 ? "#ff4488" : i % 5 === 0 ? "#44ffee" : "rgba(199,125,255,0.6)",
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 9,
                  }}>{c}</span>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Analysis panel — only when done */}
          {phase === "done" && analysis && (
            <div style={{
              display: "flex", flexDirection: "column", gap: 16,
              animation: "fadeSlideUp 0.7s ease both",
            }}>
              {/* Dream title + archetype */}
              <div style={{
                background: "rgba(10,5,25,0.8)",
                backdropFilter: "blur(24px)",
                border: `1px solid ${accentColor}35`,
                borderRadius: 12, padding: "20px 22px",
                position: "relative", overflow: "hidden",
              }}>
                <div style={{
                  position: "absolute", top: 0, left: 0, right: 0, height: 2,
                  background: `linear-gradient(to right, transparent, ${accentColor}, transparent)`,
                  opacity: 0.7,
                }} />

                <div style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 9, letterSpacing: "0.3em",
                  color: `${accentColor}80`, marginBottom: 8,
                  textTransform: "uppercase",
                }}>◈ Dream Title</div>

                <div style={{
                  fontFamily: "'Cinzel Decorative', serif",
                  fontSize: "clamp(1rem, 2.5vw, 1.5rem)",
                  color: "#e8d5ff",
                  letterSpacing: "0.08em",
                  textShadow: `0 0 20px ${accentColor}60`,
                  marginBottom: 14,
                  lineHeight: 1.3,
                }}>
                  {analysis.title}
                </div>

                <div style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  padding: "6px 14px",
                  background: `${accentColor}15`,
                  border: `1px solid ${accentColor}40`,
                  borderRadius: 20,
                }}>
                  <div style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: accentColor,
                    boxShadow: `0 0 8px ${accentColor}`,
                  }} />
                  <span style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: 10, letterSpacing: "0.2em",
                    color: accentColor, textTransform: "uppercase",
                  }}>
                    {analysis.archetype}
                  </span>
                  <span style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 9,
                    color: `${accentColor}60`,
                    letterSpacing: "0.1em",
                    borderLeft: `1px solid ${accentColor}30`,
                    paddingLeft: 8,
                    textTransform: "uppercase",
                  }}>
                    {analysis.mood}
                  </span>
                </div>
              </div>

              {/* Tabs */}
              <div style={{
                background: "rgba(10,5,25,0.8)",
                backdropFilter: "blur(24px)",
                border: `1px solid ${accentColor}25`,
                borderRadius: 12, overflow: "hidden",
              }}>
                <div style={{
                  display: "flex",
                  borderBottom: `1px solid ${accentColor}20`,
                }}>
                  {(["message", "symbols"] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      style={{
                        flex: 1, padding: "12px 0",
                        background: activeTab === tab ? `${accentColor}15` : "transparent",
                        border: "none",
                        borderBottom: activeTab === tab ? `2px solid ${accentColor}` : "2px solid transparent",
                        color: activeTab === tab ? accentColor : "rgba(157,78,221,0.4)",
                        fontFamily: "'Cinzel', serif",
                        fontSize: 10, letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                        transition: "all 0.2s",
                      }}
                    >
                      {tab === "message" ? "◈ Interpretation" : "◇ Symbols"}
                    </button>
                  ))}
                </div>

                <div style={{ padding: "20px 22px" }}>
                  {activeTab === "message" ? (
                    <p style={{
                      fontFamily: "'IM Fell English', Georgia, serif",
                      fontSize: 15, lineHeight: 1.9,
                      color: "rgba(215,200,245,0.85)",
                      margin: 0, fontStyle: "italic",
                      animation: "fadeSlideUp 0.5s ease both",
                    }}>
                      "{analysis.coreMessage}"
                    </p>
                  ) : (
                    <div style={{
                      display: "flex", flexDirection: "column", gap: 16,
                      animation: "fadeSlideUp 0.5s ease both",
                    }}>
                      {analysis.symbols.map((s, i) => (
                        <SymbolCard
                          key={i}
                          symbol={s.symbol}
                          meaning={s.meaning}
                          index={i}
                          accentColor={accentColor}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Color palette bar */}
              <div style={{
                display: "flex", gap: 8, alignItems: "center",
              }}>
                <span style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 9, letterSpacing: "0.2em",
                  color: "rgba(157,78,221,0.4)",
                  textTransform: "uppercase", flexShrink: 0,
                }}>Palette</span>
                <div style={{ display: "flex", gap: 6, flex: 1 }}>
                  {analysis.colorPalette.map((c, i) => (
                    <div key={i} style={{
                      flex: 1, height: 20, borderRadius: 4,
                      background: c,
                      boxShadow: `0 0 10px ${c}60`,
                      border: `1px solid ${c}80`,
                    }} title={c} />
                  ))}
                </div>
              </div>

              {/* New dream button */}
              <button
                onClick={handleReset}
                style={{
                  background: "transparent",
                  border: `1px solid rgba(157,78,221,0.3)`,
                  borderRadius: 8,
                  color: "rgba(157,78,221,0.6)",
                  fontFamily: "'Cinzel', serif",
                  fontSize: 10, letterSpacing: "0.25em",
                  padding: "10px 0",
                  cursor: "pointer",
                  textTransform: "uppercase",
                  transition: "all 0.3s",
                  width: "100%",
                }}
                onMouseEnter={e => {
                  (e.target as HTMLButtonElement).style.borderColor = "rgba(157,78,221,0.7)";
                  (e.target as HTMLButtonElement).style.color = "#c77dff";
                }}
                onMouseLeave={e => {
                  (e.target as HTMLButtonElement).style.borderColor = "rgba(157,78,221,0.3)";
                  (e.target as HTMLButtonElement).style.color = "rgba(157,78,221,0.6)";
                }}
              >
                ↺ Decode Another Dream
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          marginTop: "auto", paddingTop: 24,
          fontFamily: "'Space Mono', monospace",
          fontSize: 9, letterSpacing: "0.2em",
          color: "rgba(157,78,221,0.25)",
          textAlign: "center", textTransform: "uppercase",
        }}>
          DreamDecoder · Powered by Claude AI · Dream · Decode · Transcend
        </div>
      </div>
    </div>
  );
}
