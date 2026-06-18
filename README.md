# UmlandoView — African Counter-Narrative Engine

> AADHIH: Reclaiming African Voices Hackathon · UNISA 2026

Paste a colonial-era document. UmlandoView surfaces its buried biases, names the voices it erased, and generates an African-centred counter-narrative — powered by Groq AI.

---

## Setup & Running

### 1. Get a Groq API key
Sign up free at https://console.groq.com → go to **API Keys** → create a key.

### 2. Extract and install

```bash
unzip umlandoview.zip
cd umlandoview
npm install
```

### 3. Add your API key

Open the `.env` file in the project root and replace the placeholder:

```
VITE_GROQ_API_KEY=gsk_your_actual_key_here
```

Save the file. **You only do this once.**

### 4. Run

```bash
npm run dev
```

Open http://localhost:5173 — the app loads with your key pre-configured. No login, no pasting keys.

---

## Project Structure

```
umlandoview/
├── .env                  ← your Groq API key (never commit this)
├── .gitignore            ← .env is excluded from git
├── index.html            ← app shell (spinner CSS lives here)
├── package.json          ← React 18 + Vite 5
├── vite.config.js        ← Vite + React plugin
├── README.md
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx          ← mounts the app
    └── UmlandoView.jsx   ← entire application (single file)
```

---

## Using the App

1. **Choose a model** from the dropdown in the header
2. **Paste a colonial document** — or click one of the 3 preloaded examples
3. Click **"Reclaim This Narrative →"**
4. Explore the results across 4 tabs:

| Tab | What it shows |
|---|---|
| Counter-Narrative | Full African-centred rewriting of the document |
| Erased Voices | Who the document silenced and what their real role was |
| Colonial Bias | Exact phrases flagged with analysis of why they're biased |
| Historical Context | Suppressed knowledge systems + resistance that existed |

The bottom of the results shows a **side-by-side split** of the original text vs. the reclaimed opening.

---

## Available Models

| Model | Best for |
|---|---|
| LLaMA 3.3 70B | Best quality counter-narratives (recommended) |
| LLaMA 4 Scout 17B | Newer model, fast and capable |
| Qwen QwQ 32B | Strong reasoning, good for complex documents |
| LLaMA 3.1 8B | Fastest, good for quick tests |

---

## Hackathon Alignment

| Judging Criterion | Weight | How UmlandoView addresses it |
|---|---|---|
| Humanities Depth & Relevance | 30% | AI grounded in African epistemologies; surfaces bias, names erased voices, rewrites from within African experience |
| Community Impact | 25% | Directly targets records (Land Acts, mining reports, missionary texts) that harmed SA communities |
| Accessibility & Inclusivity | 20% | Runs in-browser, no login, plain language UI, preloaded examples lower the barrier to entry |
| Creativity & Innovation | 15% | Counter-narrative overlay is a novel digital humanities approach |
| Sustainability & Future Potential | 10% | Stateless, free-tier viable, extensible to PDF upload and archive saving |

---

## Security Notes

- Your API key is stored in `.env` only — it never appears in the UI
- `.env` is in `.gitignore` and will not be committed if you push to GitHub
- The key is only ever sent directly to `api.groq.com` — nowhere else

---

## Contact

AADHIH Project · chs-adh@unisa.ac.za
