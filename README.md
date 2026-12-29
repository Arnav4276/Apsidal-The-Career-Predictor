<div align="center">
  <img src="frontend/assets/aistudio/apsidal-logo_3c380161.png" alt="Apsidal Logo" width="88" height="88" />
  <h1>Apsidal</h1>
  <p><strong>From launch velocity to peak orbit.</strong></p>
  <p>Dual-axis career intelligence that separates <em>where you will genuinely thrive</em> from <em>where the modern market is most likely to hire you</em>.</p>

  <p>
    <img src="https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22+">
    <img src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5">
    <img src="https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript ES Modules">
    <img src="https://img.shields.io/badge/Gemini_AI-Integrated-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini AI">
    <img src="https://img.shields.io/badge/Quasar_AI-Live_Q%26A-38BDF8?style=for-the-badge" alt="Quasar AI">
    <img src="https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel Ready">
  </p>
</div>

---

## Why Apsidal?

Most career tools blur curiosity into hireability, inflating match percentages without accounting for competition density, missing core skills, or day-to-day burnout risk.

In orbital mechanics, the **apsidal line** links a trajectory's fastest launch point (**Periapsis**) to its farthest sustainable peak (**Apoapsis**):

- **Axis 1 — Comfort & Satisfaction Fit:** Evaluates work rhythm, coding intensity, autonomy, and domain curiosity to predict long-term sustainability.
- **Axis 2 — Realistic Hiring Probability:** Scores your verified skill stack, proficiency depth (`Beginner` / `Intermediate` / `Advanced`), and **Proof of Work** against **133 indexed roles** using L2-normalized **TF-IDF Cosine Similarity** (plus optional Gemini structured synthesis), factoring in market competition and entry barriers.

---

## Core Capabilities

| Capability | What It Does |
| :--- | :--- |
| **Live Telemetry Preview** | Interactive hero widget with 3 sample personas and a live global **`INR (₹)` / `USD ($)`** currency toggle across all salary bands. |
| **Interactive Orbital Concept & Pipeline** | Clickable `Periapsis → Apsidal Axis → Apoapsis` orbital schematic and a 4-stage transparent telemetry breakdown. |
| **Career Atlas (22 Roles / 10 Domains)** | Searchable, filterable explorer (`High Demand`, `Entry-Friendly`, `Remote-Friendly`, `Low Coding`) with honest day-to-day breakdowns, compensation progression, and role pinning. |
| **5-Step Predictor Wizard** | Auto-saved `localStorage` assessment covering Foundation, Categorized Skills + Proof of Work, Bipolar Work-Style Sliders, Market Constraints, Dealbreakers, plus 3 instant Sample Profiles. |
| **Apsidal Report Dashboard** | `#1 Recommended Orbit`, independent Highest Comfort vs. Highest Hiring Probability callouts, clickable Dual-Axis Quadrant scatter plot, Top 5 role inspector, phase-by-phase learning roadmap, Compare view, Print/PDF & JSON export. |
| **What-If Orbit Simulator** | Toggle missing skills, portfolio proof, weekly study hours, and relocation settings to see real-time recalculation of Hiring Probability and Time-to-Ready. |
| **Saved Orbits Snapshots** | Save, reopen, re-run, and manage career trajectory snapshots locally with a live navbar badge counter. |
| **Dual AI Help (Apsidal Advisor & Quasar AI)** | Context-aware Gemini career Q&A plus a compact floating **Quasar AI** quick-Q&A popup streaming live from `https://quasar-theaichatbot.vercel.app/` with **Reset** and **Live Quasar ↗** full-mode escalation. |

---

## Architecture & Scoring Engine

```text
Browser (Vanilla ES Modules + CSS Telemetry UI)
  ├── /frontend/components/*     Modular UI (Hero, WhyApsidal, CareerAtlas, Wizard, Report, WhatIf, Drawers)
  ├── /frontend/services/*       API clients, SSE Quasar stream parser, localStorage repository
  └── /frontend/utils/*          Deterministic orbital math, filters, wizard validation, report/What-If models
          │
          ▼  REST + SSE (Express 5 / Vercel Serverless)
Node.js Backend (/server.js & /api/index.js)
  ├── /lib/predictor.js          L2-normalized TF-IDF vectorizer + Cosine Similarity over 133 roles
  ├── /lib/predictionService.js  Provider abstraction:
  │     ├── GeminiPredictionProvider  (Structured JSON + XML-sandboxed untrusted inputs)
  │     └── LocalHeuristicProvider    (Deterministic offline dual-axis scoring fallback)
  └── /dataset/raw_skills.csv    133-role technical skill matrix
```

### API Endpoints

| Method | Route | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/skills` | Extracts sorted technical skills and total indexed roles (`133`) from `dataset/raw_skills.csv`. |
| `GET` | `/api/advisor/status` | Reports whether server-side `GEMINI_API_KEY` is configured for AI scoring/advisor routes. |
| `POST` | `/predict` | Computes ranked career orbits (`Comfort Fit`, `Hiring Probability`, skill deltas, friction notes, and optional pinned role benchmark). |
| `POST` | `/api/advisor` | Context-grounded career Q&A backed by Gemini (returns a clear `503` guidance message if key is unset). |
| `POST` | `/api/quasar` | Server-side SSE proxy forwarding concise Q&A queries to live **Quasar AI** (`https://quasar-theaichatbot.vercel.app/api/chat`) cleanly without browser CORS blocks. |

---

## Tech Stack

- **Runtime:** Node.js `>=22.0.0` (ES Modules)
- **Server & Serverless:** Express `^5.3.0`, Vercel Serverless Functions (`api/index.js`)
- **AI SDK:** `@google/genai` (`^3.12.0`) with graceful offline deterministic fallback
- **Frontend:** Semantic HTML5, modular CSS3 (custom telemetry dark system + `@media print`), Vanilla JavaScript ES Modules
- **Testing:** Built-in `node:test` + `node:assert/strict` (`36` unit & integration tests)

---

## Project Structure

```text
.
├── api/
│   └── index.js                  # Vercel serverless Express entry handler
├── dataset/
│   └── raw_skills.csv            # Indexed role-to-skill matrix (133 roles)
├── frontend/
│   ├── assets/aistudio/          # Static brand logo assets for Vercel output
│   ├── components/               # UI modules (ApsidalLogo, CareerAtlas, PredictorWizard, ResultsDashboard, QuasarDrawer, etc.)
│   ├── config/apiConfig.js       # Client endpoint & Quasar live URL config
│   ├── data/careers.js           # 22 rich curated Career Atlas roles (INR/USD bands, work-style profiles, roadmaps)
│   ├── services/                 # advisorService, quasarService (SSE), storageService
│   ├── utils/                    # orbitalMath, atlasFilter, skills, wizardModel, reportModel + unit tests
│   ├── app.js                    # State orchestrator & DOM event wiring
│   ├── index.html                # Single-page entry document
│   └── style.css                 # Aerospace telemetry styling, responsive rules, & print layout
├── lib/
│   ├── apiConfig.js              # Server AI & Quasar integration config
│   ├── predictor.js              # TF-IDF cosine similarity & dual-axis calculator
│   ├── predictionService.js      # Gemini + Offline Heuristic provider abstraction
│   └── *.test.js                 # Backend & Vercel routing test suite
├── public/assets/aistudio/       # Local Express static brand asset mirror
├── .env.example                  # Environment variable template (PORT, GEMINI_API_KEY)
├── package.json                  # Scripts (dev, start, build, lint) & Node engine
├── server.js                     # Express 5 server + Vercel __route path restoration middleware
└── vercel.json                   # Vercel outputDirectory ("frontend"), dataset bundling, & rewrites
```

---

## Local Development

### 1. Prerequisites
- **Node.js 22+** (`node -v`)

### 2. Setup & Run
```bash
# Install dependencies
npm install

# Optional: configure server-side Gemini API key
cp .env.example .env
# Add your GEMINI_API_KEY in .env (never commit .env)

# Start local Express server on http://localhost:3000
npm run dev
```

### 3. Verification & Tests
```bash
# Run all 36 unit & Vercel route integration tests
node --test lib/*.test.js frontend/**/*.test.js

# Syntax check across all server, library, and frontend ES modules
npm run lint
npm run build
```

---

## Deploying to Vercel

`vercel.json` is preconfigured to serve `frontend/` statically, bundle `dataset/**` into `api/index.js`, and rewrite `/api/*` and `/predict` cleanly.

1. Import this repository in the **Vercel Dashboard** (**Add New… → Project**).
2. Configure **Project Settings**:
   - **Framework Preset:** `Other`
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `frontend`
   - **Install Command:** `npm install`
   - **Node.js Version:** `22.x`
3. *(Optional)* Add **Environment Variable**:
   - **Key:** `GEMINI_API_KEY` → **Value:** your Gemini API key *(do not set `PORT` on Vercel)*.
4. Click **Deploy**. Even without `GEMINI_API_KEY`, the deterministic Offline Scoring Engine, Career Atlas, What-If Simulator, Saved Orbits, and live Quasar AI popup work out of the box.

---

<div align="center">
  <sub>Apsidal · Orbital Career Telemetry · Match percentages and compensation bands are planning estimates only.</sub>
</div>
