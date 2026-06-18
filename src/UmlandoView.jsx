import { useState, useRef } from "react";

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

const GROQ_MODELS = [
  { id: "llama-3.3-70b-versatile", label: "LLaMA 3.3 70B (recommended)" },
  { id: "llama4-scout-17b-16e-instruct", label: "LLaMA 4 Scout 17B" },
  { id: "qwen-qwq-32b", label: "Qwen QwQ 32B" },
  { id: "llama-3.1-8b-instant", label: "LLaMA 3.1 8B (fastest)" },
];

const EXAMPLE_TEXTS = [
  {
    label: "Land Act Notice (1913)",
    text: `The Natives Land Act of 1913 was passed to regulate the occupation of land by natives in the Union of South Africa. Under this Act, natives are prohibited from purchasing, hiring, or acquiring land outside of designated scheduled areas. These areas, comprising approximately 7% of South Africa's total land area, have been set aside for native occupation. The Act is designed to ensure orderly development and to prevent the intermixture of races in land ownership, thereby maintaining the stability of agricultural production and the proper administration of native affairs.`,
  },
  {
    label: "Missionary Report (1850s)",
    text: `The native tribes of this region remain in a state of primitive darkness, devoid of letters, science, or any of those arts which distinguish civilised man from the savage. Their customs, though firmly held, are the product of ignorance and superstition rather than wisdom. The missionary endeavour seeks to lift these peoples from their present condition and introduce them to the blessings of Christian civilisation. Progress has been slow, as the native mind is resistant to improvement, but with continued effort and patience, it is hoped that the African may yet be brought into the light of the modern world.`,
  },
  {
    label: "Colonial Mining Report (1890s)",
    text: `The Witwatersrand gold fields have proven exceedingly rich and offer tremendous opportunity for capital investment. Native labour is readily available and may be obtained at low cost. The native worker is well suited by temperament and constitution to underground work, and requires only firm management to be rendered productive. The Chamber of Mines has established compounds for the housing of native labourers, ensuring their welfare and preventing unnecessary movement between employers. These measures have greatly improved the efficiency of mining operations across the Rand.`,
  },
];

const SYSTEM_PROMPT = `You are UmlandoView's African Counter-Narrative Engine — a digital humanities AI trained in African history, postcolonial theory, and decolonial scholarship.

Your task is to analyse colonial-era historical documents and produce a structured counter-narrative response. You are not neutral: you speak from African epistemologies, centring African agency, dignity, and lived experience.

Respond ONLY in valid JSON with this exact structure:
{
  "title": "Short title for this counter-narrative (5-8 words)",
  "period": "Estimated historical period of the document",
  "erasedVoices": [
    { "name": "Name or group erased/marginalised", "role": "What their actual role/experience was" }
  ],
  "biasedPhrases": [
    { "phrase": "Exact phrase from the text", "analysis": "Why this phrase is biased or colonial" }
  ],
  "counterNarrative": "A full rewritten narrative (3-5 paragraphs) of this document from an African-centred perspective. Name specific communities, their knowledge systems, their resistance, and their humanity. Use the first person plural 'we' to speak from within African experience where appropriate.",
  "epistemologicalNote": "A brief scholarly note (2-3 sentences) on what African knowledge systems or oral traditions this document suppressed.",
  "resistanceContext": "What forms of resistance existed against the conditions described in this document (2-3 sentences)."
}

Return ONLY the JSON object. No preamble, no markdown fences, no explanation.`;

export default function UmlandoView() {
  const [model, setModel] = useState(GROQ_MODELS[0].id);
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("counter");
  const resultRef = useRef(null);

  const analyseDocument = async () => {
    if (!GROQ_API_KEY) {
      setError("No API key found. Add VITE_GROQ_API_KEY to your .env file and restart the dev server.");
      return;
    }
    if (!inputText.trim()) { setError("Paste a colonial-era document to analyse."); return; }
    setError("");
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          max_tokens: 2000,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Analyse this colonial document and return the counter-narrative JSON:\n\n${inputText}` },
          ],
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || "Groq API error");
      }

      const data = await response.json();
      const raw = data.choices[0].message.content.trim();
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e) {
      setError(e.message.includes("JSON") ? "The AI returned an unexpected format. Try again." : e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (ex) => {
    setInputText(ex.text);
    setResult(null);
    setError("");
  };

  return (
    <div style={styles.root}>
      {/* ── Header ── */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logoGroup}>
            <div style={styles.logoMark}>✦</div>
            <div>
              <div style={styles.logoName}>UmlandoView</div>
              <div style={styles.logoSub}>African Counter-Narrative Engine</div>
            </div>
          </div>
          <div style={styles.headerRight}>
            <select value={model} onChange={e => setModel(e.target.value)} style={styles.modelSelect}>
              {GROQ_MODELS.map(m => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
            <div style={styles.headerTag}>AADHIH · Reclaiming African Voices</div>
          </div>
        </div>
      </header>

      <main style={styles.main}>

        {/* ── Intro ── */}
        <section style={styles.intro}>
          <h1 style={styles.headline}>
            Rewrite the archive.<br />
            <span style={styles.headlineAccent}>From the inside out.</span>
          </h1>
          <p style={styles.subtext}>
            Paste a colonial-era document. UmlandoView surfaces its buried biases, names the
            voices it erased, and generates an African-centred counter-narrative — restoring
            what was never meant to be remembered.
          </p>
        </section>

        {/* ── Input ── */}
        <section style={styles.card}>
          <div style={styles.cardLabelRow}>
            <div style={styles.cardLabel}>Colonial Document</div>
            <div style={styles.exampleRow}>
              <span style={styles.exampleLabel}>Load example:</span>
              {EXAMPLE_TEXTS.map(ex => (
                <button key={ex.label} onClick={() => loadExample(ex)} style={styles.exampleBtn}>
                  {ex.label}
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder="Paste a colonial-era document, historical record, mission report, land act, or any text that requires African reinterpretation..."
            style={styles.textarea}
          />
          <div style={styles.inputFooter}>
            <span style={styles.charCount}>{inputText.length} characters</span>
            <button
              onClick={analyseDocument}
              disabled={loading}
              style={loading ? { ...styles.analyseBtn, ...styles.analyseBtnDisabled } : styles.analyseBtn}
            >
              {loading ? (
                <span style={styles.loadingInner}>
                  <span style={styles.spinner} /> Analysing...
                </span>
              ) : "Reclaim This Narrative →"}
            </button>
          </div>
          {error && <div style={styles.errorBox}>{error}</div>}
        </section>

        {/* ── Results ── */}
        {result && (
          <section ref={resultRef} style={styles.results}>
            <div style={styles.resultsHeader}>
              <div>
                <div style={styles.resultsTitle}>{result.title}</div>
                <div style={styles.resultsMeta}>
                  <span style={styles.metaChip}>{result.period}</span>
                  <span style={styles.metaChip}>{result.erasedVoices?.length} erased voices identified</span>
                  <span style={styles.metaChip}>{result.biasedPhrases?.length} colonial phrases surfaced</span>
                </div>
              </div>
            </div>

            {/* Tab bar */}
            <div style={styles.tabBar}>
              {[
                ["counter", "Counter-Narrative"],
                ["erased", "Erased Voices"],
                ["bias", "Colonial Bias"],
                ["context", "Historical Context"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  style={activeTab === key ? { ...styles.tab, ...styles.tabActive } : styles.tab}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div style={styles.tabContent}>

              {activeTab === "counter" && (
                <div>
                  <div style={styles.contentLabel}>African-Centred Rewriting</div>
                  <div style={styles.narrativeText}>
                    {result.counterNarrative?.split("\n").filter(Boolean).map((para, i) => (
                      <p key={i} style={styles.narrativePara}>{para}</p>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "erased" && (
                <div>
                  <div style={styles.contentLabel}>Voices Erased by This Document</div>
                  <div style={styles.voiceGrid}>
                    {result.erasedVoices?.map((v, i) => (
                      <div key={i} style={styles.voiceCard}>
                        <div style={styles.voiceName}>{v.name}</div>
                        <div style={styles.voiceRole}>{v.role}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "bias" && (
                <div>
                  <div style={styles.contentLabel}>Colonial Language — Surfaced</div>
                  {result.biasedPhrases?.map((b, i) => (
                    <div key={i} style={styles.biasCard}>
                      <div style={styles.biasPhrase}>"{b.phrase}"</div>
                      <div style={styles.biasAnalysis}>{b.analysis}</div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "context" && (
                <div style={styles.contextGrid}>
                  <div style={styles.contextCard}>
                    <div style={styles.contextCardLabel}>Suppressed Epistemologies</div>
                    <p style={styles.contextText}>{result.epistemologicalNote}</p>
                  </div>
                  <div style={styles.contextCard}>
                    <div style={styles.contextCardLabel}>Resistance That Existed</div>
                    <p style={styles.contextText}>{result.resistanceContext}</p>
                  </div>
                </div>
              )}

            </div>

            {/* Split view */}
            <div style={styles.splitView}>
              <div style={styles.splitPanel}>
                <div style={styles.splitLabel}>ORIGINAL COLONIAL TEXT</div>
                <p style={styles.splitText}>{inputText}</p>
              </div>
              <div style={{ ...styles.splitPanel, ...styles.splitPanelRight }}>
                <div style={{ ...styles.splitLabel, color: "#C8955C" }}>RECLAIMED NARRATIVE</div>
                <p style={styles.splitText}>
                  {result.counterNarrative?.split("\n").filter(Boolean)[0]}...
                </p>
              </div>
            </div>

          </section>
        )}

      </main>

      <footer style={styles.footer}>
        <span>UmlandoView · AADHIH Reclaiming African Voices Hackathon · UNISA 2026</span>
        <span style={styles.footerDot}>✦</span>
        <span>Powered by Groq AI · Decolonial Digital Humanities</span>
      </footer>
    </div>
  );
}

/* ─────────────────────────── STYLES ─────────────────────────── */
const EARTH = "#1A0F07";
const BARK  = "#2D1A0E";
const CLAY  = "#C8955C";
const GOLD  = "#E8B84B";
const SAND  = "#F2E8D9";
const CREAM = "#FAF6F0";
const OCHRE = "#B5651D";
const MUTED = "#7A6555";

const styles = {
  root: {
    minHeight: "100vh",
    background: CREAM,
    fontFamily: "'Georgia', 'Times New Roman', serif",
    color: EARTH,
  },
  header: {
    background: BARK,
    borderBottom: `3px solid ${CLAY}`,
  },
  headerInner: {
    maxWidth: 960,
    margin: "0 auto",
    padding: "16px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
  logoGroup: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  logoMark: {
    fontSize: 28,
    color: GOLD,
    lineHeight: 1,
  },
  logoName: {
    fontSize: 22,
    fontWeight: "bold",
    color: SAND,
    letterSpacing: "0.04em",
  },
  logoSub: {
    fontSize: 11,
    color: CLAY,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    marginTop: 2,
  },
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  modelSelect: {
    padding: "6px 12px",
    background: "rgba(255,255,255,0.08)",
    border: `1px solid ${OCHRE}`,
    borderRadius: 3,
    color: SAND,
    fontSize: 12,
    fontFamily: "'Arial', sans-serif",
    cursor: "pointer",
    outline: "none",
  },
  headerTag: {
    fontSize: 11,
    color: CLAY,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    border: `1px solid ${OCHRE}`,
    padding: "4px 10px",
    borderRadius: 2,
  },
  main: {
    maxWidth: 960,
    margin: "0 auto",
    padding: "40px 24px 60px",
  },
  intro: {
    marginBottom: 40,
    borderLeft: `4px solid ${CLAY}`,
    paddingLeft: 24,
  },
  headline: {
    fontSize: 38,
    fontWeight: "bold",
    lineHeight: 1.2,
    margin: "0 0 16px",
    color: BARK,
  },
  headlineAccent: {
    color: OCHRE,
    fontStyle: "italic",
  },
  subtext: {
    fontSize: 17,
    lineHeight: 1.7,
    color: MUTED,
    maxWidth: 640,
    margin: 0,
  },
  card: {
    background: "#fff",
    border: `1px solid #DDD0C0`,
    borderRadius: 6,
    padding: "24px",
    marginBottom: 24,
    boxShadow: "0 2px 8px rgba(26,15,7,0.06)",
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: CLAY,
    fontFamily: "'Arial', sans-serif",
  },
  cardLabelRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 8,
  },
  exampleRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  exampleLabel: {
    fontSize: 12,
    color: MUTED,
    fontFamily: "'Arial', sans-serif",
  },
  exampleBtn: {
    padding: "4px 10px",
    border: `1px solid ${CLAY}`,
    borderRadius: 3,
    background: "transparent",
    color: OCHRE,
    cursor: "pointer",
    fontSize: 12,
    fontFamily: "'Arial', sans-serif",
  },
  textarea: {
    width: "100%",
    minHeight: 200,
    padding: "14px",
    border: `1px solid #CCC0B0`,
    borderRadius: 4,
    fontSize: 15,
    lineHeight: 1.7,
    fontFamily: "'Georgia', serif",
    background: CREAM,
    color: EARTH,
    resize: "vertical",
    outline: "none",
    boxSizing: "border-box",
  },
  inputFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    flexWrap: "wrap",
    gap: 12,
  },
  charCount: {
    fontSize: 12,
    color: MUTED,
    fontFamily: "'Arial', sans-serif",
  },
  analyseBtn: {
    padding: "12px 28px",
    background: BARK,
    color: GOLD,
    border: "none",
    borderRadius: 4,
    fontSize: 15,
    fontFamily: "'Georgia', serif",
    cursor: "pointer",
    letterSpacing: "0.02em",
  },
  analyseBtnDisabled: {
    background: "#9A8070",
    cursor: "not-allowed",
    color: "#D0C0A8",
  },
  loadingInner: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  spinner: {
    display: "inline-block",
    width: 14,
    height: 14,
    border: "2px solid rgba(232,184,75,0.3)",
    borderTop: `2px solid ${GOLD}`,
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  errorBox: {
    marginTop: 12,
    padding: "12px 16px",
    background: "#FFF0E8",
    border: `1px solid #E8A080`,
    borderRadius: 4,
    color: "#8B3A1A",
    fontSize: 14,
    fontFamily: "'Arial', sans-serif",
  },
  results: {
    background: "#fff",
    border: `1px solid #DDD0C0`,
    borderRadius: 6,
    overflow: "hidden",
    boxShadow: "0 2px 16px rgba(26,15,7,0.10)",
  },
  resultsHeader: {
    background: BARK,
    padding: "24px 28px",
  },
  resultsTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: SAND,
    marginBottom: 10,
  },
  resultsMeta: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
  metaChip: {
    fontSize: 11,
    fontFamily: "'Arial', sans-serif",
    background: "rgba(200,149,92,0.25)",
    color: CLAY,
    border: `1px solid rgba(200,149,92,0.4)`,
    padding: "3px 10px",
    borderRadius: 20,
    letterSpacing: "0.06em",
  },
  tabBar: {
    display: "flex",
    borderBottom: `1px solid #DDD0C0`,
    background: SAND,
    overflowX: "auto",
  },
  tab: {
    padding: "14px 22px",
    border: "none",
    background: "transparent",
    color: MUTED,
    cursor: "pointer",
    fontSize: 13,
    fontFamily: "'Arial', sans-serif",
    letterSpacing: "0.04em",
    borderBottom: "3px solid transparent",
    whiteSpace: "nowrap",
  },
  tabActive: {
    color: OCHRE,
    borderBottom: `3px solid ${CLAY}`,
    background: "#fff",
  },
  tabContent: {
    padding: "28px",
  },
  contentLabel: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: CLAY,
    marginBottom: 20,
    fontFamily: "'Arial', sans-serif",
  },
  narrativeText: {
    borderLeft: `3px solid ${CLAY}`,
    paddingLeft: 20,
  },
  narrativePara: {
    fontSize: 16,
    lineHeight: 1.8,
    color: BARK,
    margin: "0 0 16px",
  },
  voiceGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: 16,
  },
  voiceCard: {
    background: SAND,
    border: `1px solid #DDD0C0`,
    borderRadius: 4,
    padding: "16px",
    borderTop: `3px solid ${CLAY}`,
  },
  voiceName: {
    fontSize: 15,
    fontWeight: "bold",
    color: BARK,
    marginBottom: 6,
  },
  voiceRole: {
    fontSize: 14,
    color: MUTED,
    lineHeight: 1.5,
    fontFamily: "'Arial', sans-serif",
  },
  biasCard: {
    marginBottom: 20,
    padding: "16px 20px",
    background: "#FFF8F0",
    border: `1px solid #E8C898`,
    borderLeft: `4px solid ${GOLD}`,
    borderRadius: 4,
  },
  biasPhrase: {
    fontSize: 15,
    fontStyle: "italic",
    color: BARK,
    marginBottom: 8,
    fontWeight: "bold",
  },
  biasAnalysis: {
    fontSize: 14,
    color: MUTED,
    lineHeight: 1.6,
    fontFamily: "'Arial', sans-serif",
  },
  contextGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 20,
  },
  contextCard: {
    background: SAND,
    border: `1px solid #DDD0C0`,
    borderRadius: 4,
    padding: "20px",
  },
  contextCardLabel: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: CLAY,
    marginBottom: 12,
    fontFamily: "'Arial', sans-serif",
  },
  contextText: {
    fontSize: 15,
    lineHeight: 1.7,
    color: BARK,
    margin: 0,
  },
  splitView: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    borderTop: `1px solid #DDD0C0`,
  },
  splitPanel: {
    padding: "24px 28px",
    borderRight: `1px solid #DDD0C0`,
  },
  splitPanelRight: {
    borderRight: "none",
    background: "#FFFBF5",
  },
  splitLabel: {
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    color: MUTED,
    marginBottom: 12,
    fontFamily: "'Arial', sans-serif",
  },
  splitText: {
    fontSize: 13,
    lineHeight: 1.7,
    color: BARK,
    margin: 0,
    fontStyle: "italic",
  },
  footer: {
    background: BARK,
    borderTop: `2px solid ${CLAY}`,
    padding: "16px 24px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    fontSize: 12,
    color: MUTED,
    fontFamily: "'Arial', sans-serif",
    flexWrap: "wrap",
  },
  footerDot: {
    color: GOLD,
  },
};
