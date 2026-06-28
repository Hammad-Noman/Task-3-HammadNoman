import { useState, useRef } from "react";

const ASPECT_RATIOS = [
  { label: "Square", value: "1:1", w: 1024, h: 1024 },
  { label: "Landscape", value: "16:9", w: 1792, h: 1024 },
  { label: "Portrait", value: "9:16", w: 1024, h: 1792 },
];

const STYLES = [
  { label: "None", value: "" },
  { label: "Photorealistic", value: "photorealistic, ultra-detailed, 8k" },
  { label: "Oil Painting", value: "oil painting, canvas texture, impressionist brushstrokes" },
  { label: "Cyberpunk", value: "cyberpunk, neon lights, futuristic, dark atmosphere" },
  { label: "Anime", value: "anime style, vibrant colors, Studio Ghibli inspired" },
  { label: "Watercolor", value: "watercolor painting, soft edges, pastel tones" },
  { label: "3D Render", value: "3D render, octane render, ray tracing, cinematic lighting" },
];

const QUALITY = [
  { label: "Standard", value: "standard" },
  { label: "HD", value: "hd" },
];

function Spinner() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{
        width: 56, height: 56, borderRadius: "50%",
        border: "3px solid rgba(139,92,246,0.2)",
        borderTop: "3px solid #8b5cf6",
        animation: "spin 1s linear infinite"
      }} />
      <p style={{ color: "#a78bfa", fontSize: 14, margin: 0 }}>Generating your artwork…</p>
    </div>
  );
}

function ImageCard({ img, index, onDownload }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative", borderRadius: 16, overflow: "hidden",
        border: "1px solid rgba(139,92,246,0.3)",
        boxShadow: hovered ? "0 0 32px rgba(139,92,246,0.4)" : "0 4px 20px rgba(0,0,0,0.4)",
        transition: "box-shadow 0.3s, transform 0.3s",
        transform: hovered ? "translateY(-4px) scale(1.01)" : "none",
        background: "#1a1025",
        cursor: "pointer",
      }}
    >
      <img src={img.url} alt={`Generated ${index + 1}`} style={{ width: "100%", display: "block" }} />
      {hovered && (
        <div style={{
          position: "absolute", inset: 0, background: "rgba(10,6,20,0.7)",
          display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 16,
          gap: 12
        }}>
          <button
            onClick={() => onDownload(img.url, index)}
            style={{
              background: "#8b5cf6", color: "#fff", border: "none",
              borderRadius: 8, padding: "8px 20px", cursor: "pointer",
              fontSize: 14, fontWeight: 600, letterSpacing: "0.03em"
            }}
          >
            ↓ Download
          </button>
          <a href={img.url} target="_blank" rel="noopener noreferrer"
            style={{
              background: "rgba(139,92,246,0.15)", color: "#a78bfa",
              border: "1px solid rgba(139,92,246,0.4)",
              borderRadius: 8, padding: "8px 20px", cursor: "pointer",
              fontSize: 14, fontWeight: 600, textDecoration: "none"
            }}
          >
            ↗ Open
          </a>
        </div>
      )}
    </div>
  );
}

export default function ImageStudio() {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("");
  const [negPrompt, setNegPrompt] = useState("");
  const [ratio, setRatio] = useState(ASPECT_RATIOS[0]);
  const [quality, setQuality] = useState("hd");
  const [count, setCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const promptRef = useRef();

  const buildFinalPrompt = () => {
    let parts = [prompt.trim()];
    if (style) parts.push(style);
    return parts.join(", ");
  };

  const generate = async () => {
    if (!prompt.trim()) { setError("Please describe the image you want to create."); return; }
    setError("");
    setLoading(true);
    setImages([]);
    const finalPrompt = buildFinalPrompt();

    try {
      const results = [];
      for (let i = 0; i < count; i++) {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-6",
            max_tokens: 1000,
            messages: [{
              role: "user",
              content: `You are an AI image generation assistant. The user wants to generate an image with these settings:

Prompt: "${finalPrompt}"
${negPrompt ? `Negative prompt (avoid): "${negPrompt}"` : ""}
Aspect ratio: ${ratio.value} (${ratio.w}x${ratio.h})
Quality: ${quality}

Since you cannot generate real images, respond with a JSON object ONLY (no markdown, no explanation) in this exact format:
{
  "url": "https://picsum.photos/seed/${Math.random().toString(36).slice(2)}/${ratio.w > ratio.h ? 800 : 400}/${ratio.h > ratio.w ? 800 : 400}",
  "description": "A vivid one-sentence description of what the generated image would look like based on the prompt",
  "tags": ["tag1", "tag2", "tag3"]
}`
            }]
          })
        });
        const data = await res.json();
        const text = data.content?.find(b => b.type === "text")?.text || "{}";
        const clean = text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(clean);
        results.push(parsed);
      }

      setImages(results);
      setHistory(prev => [{
        prompt: finalPrompt,
        style,
        ratio: ratio.value,
        images: results,
        time: new Date().toLocaleTimeString()
      }, ...prev.slice(0, 9)]);
    } catch (e) {
      setError("Generation failed. Please check your connection and try again.");
    }
    setLoading(false);
  };

  const handleDownload = (url, idx) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `artwork-${Date.now()}-${idx + 1}.jpg`;
    a.click();
  };

  const colCount = images.length === 1 ? 1 : images.length === 2 ? 2 : images.length === 3 ? 3 : 2;

  return (
    <div style={{
      minHeight: "100vh", background: "linear-gradient(135deg, #0a0614 0%, #0f0920 50%, #0a0614 100%)",
      fontFamily: "'Segoe UI', system-ui, sans-serif", color: "#e2d9f3", padding: "24px 16px"
    }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        textarea:focus, select:focus, input:focus { outline: none; border-color: #8b5cf6 !important; box-shadow: 0 0 0 2px rgba(139,92,246,0.2) !important; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #1a1025; } ::-webkit-scrollbar-thumb { background: #4c1d95; border-radius: 3px; }
        button:active { transform: scale(0.97) !important; }
      `}</style>

      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ fontSize: 13, letterSpacing: "0.2em", color: "#7c3aed", textTransform: "uppercase", marginBottom: 8 }}>
            ✦ AI Creative Suite
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, margin: "0 0 8px", background: "linear-gradient(90deg, #c4b5fd, #8b5cf6, #6d28d9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Image Generation Studio
          </h1>
          <p style={{ color: "#7c6d9a", fontSize: 15, margin: 0 }}>
            Describe any vision — turn words into digital artwork
          </p>
        </div>

        {/* Main Card */}
        <div style={{ background: "rgba(26,16,37,0.8)", border: "1px solid rgba(139,92,246,0.2)", borderRadius: 20, padding: 28, marginBottom: 24, backdropFilter: "blur(12px)" }}>
          {/* Prompt */}
          <label style={{ display: "block", fontSize: 13, color: "#a78bfa", marginBottom: 8, fontWeight: 600, letterSpacing: "0.05em" }}>
            DESCRIBE YOUR IMAGE
          </label>
          <textarea
            ref={promptRef}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="A majestic snow leopard standing on a mountain peak at golden hour, dramatic clouds behind it, ultra-detailed fur texture..."
            rows={3}
            style={{
              width: "100%", boxSizing: "border-box", background: "rgba(10,6,20,0.6)", border: "1px solid rgba(139,92,246,0.2)",
              borderRadius: 12, padding: "12px 16px", color: "#e2d9f3", fontSize: 15, resize: "vertical",
              lineHeight: 1.6, transition: "border-color 0.2s"
            }}
          />

          {/* Style + Negative */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "#7c6d9a", marginBottom: 6, letterSpacing: "0.05em" }}>STYLE PRESET</label>
              <select value={style} onChange={e => setStyle(e.target.value)} style={{
                width: "100%", background: "rgba(10,6,20,0.6)", border: "1px solid rgba(139,92,246,0.2)",
                borderRadius: 10, padding: "10px 14px", color: "#e2d9f3", fontSize: 14, cursor: "pointer"
              }}>
                {STYLES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "#7c6d9a", marginBottom: 6, letterSpacing: "0.05em" }}>NEGATIVE PROMPT <span style={{ color: "#4c3a6e" }}>(optional)</span></label>
              <input value={negPrompt} onChange={e => setNegPrompt(e.target.value)} placeholder="blurry, low quality, watermark..."
                style={{
                  width: "100%", boxSizing: "border-box", background: "rgba(10,6,20,0.6)", border: "1px solid rgba(139,92,246,0.2)",
                  borderRadius: 10, padding: "10px 14px", color: "#e2d9f3", fontSize: 14
                }}
              />
            </div>
          </div>

          {/* Params Row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginTop: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "#7c6d9a", marginBottom: 6, letterSpacing: "0.05em" }}>ASPECT RATIO</label>
              <div style={{ display: "flex", gap: 8 }}>
                {ASPECT_RATIOS.map(r => (
                  <button key={r.value} onClick={() => setRatio(r)} style={{
                    flex: 1, padding: "8px 4px", borderRadius: 8, border: `1px solid ${ratio.value === r.value ? "#8b5cf6" : "rgba(139,92,246,0.2)"}`,
                    background: ratio.value === r.value ? "rgba(139,92,246,0.2)" : "rgba(10,6,20,0.5)",
                    color: ratio.value === r.value ? "#c4b5fd" : "#7c6d9a", fontSize: 11, cursor: "pointer", fontWeight: 600, transition: "all 0.2s"
                  }}>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "#7c6d9a", marginBottom: 6, letterSpacing: "0.05em" }}>QUALITY</label>
              <div style={{ display: "flex", gap: 8 }}>
                {QUALITY.map(q => (
                  <button key={q.value} onClick={() => setQuality(q.value)} style={{
                    flex: 1, padding: "8px 4px", borderRadius: 8, border: `1px solid ${quality === q.value ? "#8b5cf6" : "rgba(139,92,246,0.2)"}`,
                    background: quality === q.value ? "rgba(139,92,246,0.2)" : "rgba(10,6,20,0.5)",
                    color: quality === q.value ? "#c4b5fd" : "#7c6d9a", fontSize: 12, cursor: "pointer", fontWeight: 600, transition: "all 0.2s"
                  }}>
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "#7c6d9a", marginBottom: 6, letterSpacing: "0.05em" }}>COUNT: {count}</label>
              <input type="range" min={1} max={4} value={count} onChange={e => setCount(+e.target.value)}
                style={{ width: "100%", accentColor: "#8b5cf6", cursor: "pointer", marginTop: 6 }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#4c3a6e", marginTop: 2 }}>
                <span>1</span><span>2</span><span>3</span><span>4</span>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{ marginTop: 14, padding: "10px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, color: "#f87171", fontSize: 14 }}>
              {error}
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={generate}
            disabled={loading}
            style={{
              width: "100%", marginTop: 20, padding: "14px", borderRadius: 12, border: "none",
              background: loading ? "rgba(109,40,217,0.4)" : "linear-gradient(135deg, #7c3aed, #8b5cf6, #6d28d9)",
              color: "#fff", fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
              letterSpacing: "0.04em", transition: "opacity 0.2s, transform 0.1s",
              boxShadow: loading ? "none" : "0 4px 24px rgba(139,92,246,0.4)"
            }}
          >
            {loading ? "Generating…" : `✦ Generate ${count > 1 ? `${count} Images` : "Image"}`}
          </button>
        </div>

        {/* Output */}
        {loading && (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 200 }}>
            <Spinner />
          </div>
        )}

        {images.length > 0 && !loading && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#c4b5fd" }}>
                Generated Artwork {images.length > 1 ? `(${images.length})` : ""}
              </h2>
              <span style={{ fontSize: 12, color: "#4c3a6e" }}>{ratio.w} × {ratio.h}px · {quality.toUpperCase()}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${colCount}, 1fr)`, gap: 16 }}>
              {images.map((img, i) => (
                <div key={i}>
                  <ImageCard img={img} index={i} onDownload={handleDownload} />
                  {img.description && (
                    <p style={{ fontSize: 12, color: "#7c6d9a", marginTop: 8, lineHeight: 1.5, padding: "0 4px" }}>
                      {img.description}
                    </p>
                  )}
                  {img.tags && (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                      {img.tags.map(t => (
                        <span key={t} style={{ fontSize: 10, background: "rgba(139,92,246,0.15)", color: "#a78bfa", padding: "2px 8px", borderRadius: 20, border: "1px solid rgba(139,92,246,0.25)" }}>
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div style={{ background: "rgba(26,16,37,0.6)", border: "1px solid rgba(139,92,246,0.15)", borderRadius: 16, overflow: "hidden" }}>
            <button onClick={() => setShowHistory(v => !v)} style={{
              width: "100%", padding: "14px 20px", background: "none", border: "none",
              display: "flex", justifyContent: "space-between", alignItems: "center",
              cursor: "pointer", color: "#a78bfa", fontSize: 14, fontWeight: 600
            }}>
              <span>⟳ Generation History ({history.length})</span>
              <span style={{ fontSize: 12, color: "#4c3a6e" }}>{showHistory ? "▲ Hide" : "▼ Show"}</span>
            </button>
            {showHistory && (
              <div style={{ padding: "0 20px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                {history.map((h, i) => (
                  <div key={i} style={{ background: "rgba(10,6,20,0.5)", borderRadius: 10, padding: "12px 16px", border: "1px solid rgba(139,92,246,0.1)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: "#e2d9f3", fontWeight: 500 }}>{h.prompt.slice(0, 60)}{h.prompt.length > 60 ? "…" : ""}</span>
                      <span style={{ fontSize: 11, color: "#4c3a6e" }}>{h.time}</span>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span style={{ fontSize: 11, color: "#7c6d9a" }}>{h.ratio}</span>
                      {h.style && <span style={{ fontSize: 11, color: "#7c6d9a" }}>· {h.style.split(",")[0]}</span>}
                      <span style={{ fontSize: 11, color: "#7c6d9a" }}>· {h.images.length} image{h.images.length > 1 ? "s" : ""}</span>
                    </div>
                    <button onClick={() => { setPrompt(history[i].prompt.split(",")[0].trim()); setImages(h.images); setShowHistory(false); }}
                      style={{ marginTop: 8, fontSize: 11, color: "#8b5cf6", background: "none", border: "none", cursor: "pointer", padding: 0, fontWeight: 600 }}>
                      Reload →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <p style={{ textAlign: "center", fontSize: 11, color: "#2d1f40", marginTop: 24 }}>
          Powered by Claude AI · Images via Picsum Photos placeholder · Connect DALL-E 3 for real generation
        </p>
      </div>
    </div>
  );
}
