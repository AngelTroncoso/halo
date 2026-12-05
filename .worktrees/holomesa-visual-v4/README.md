# SPARTAN // CORTANA TACTICAL BENCHMARK

A Halo-themed LLM benchmarking app built with **Next.js 14 App Router**, **TypeScript**, **Tailwind CSS**, and **Recharts**. Evaluate and compare multiple LLMs via OpenRouter in tactical combat scenarios.

---

## Features

### 1 — Real SSE Streaming + Authentic TTFT

The `/api/stream` route opens a streaming fetch to OpenRouter (`stream: true`) for each selected model simultaneously. Each model's stream emits typed SSE events:

| Event type | Payload |
|-----------|---------|
| `ttft` | `{ modelId, ttft_ms }` — fired on the first non-empty delta |
| `chunk` | `{ modelId, text }` — each streamed token |
| `done` | `{ modelId, totalMs, promptTokens, completionTokens, cost }` |
| `error` | `{ modelId, error, status }` — HTTP error, timeout, or parse failure |

TTFT is the timestamp of the first non-empty delta minus the request start time.  
The client reads the stream with a `ReadableStream` reader. Each `ResultCard` shows text building word-by-word, a live elapsed timer, and a TTFT badge as soon as it arrives.

### 2 — BYOK (Bring Your Own Key)

Click **🔑 API KEY** in the header to open the key modal. Your key is stored **only in `sessionStorage`** (erased when the tab closes — never in `localStorage` or any server). The header button shows **KEY ACTIVE** in green when a session key is present.

Every API call reads the session key and passes it as `x-openrouter-key`. The server checks that header first, then falls back to `process.env.OPENROUTER_API_KEY`. If neither is set, the API returns `401 { error: 'No API key configured' }`.

**Security note:** The session key is never logged, committed, or sent anywhere except to `openrouter.ai`.

### 3 — Multi-Wave Combat (3 Dynamic Waves)

Each predefined scenario has three wave prompts:

- **Wave 1** — Initial Contact & Assessment  
- **Wave 2** — Tactical Shift (shields down / reinforcements)  
- **Wave 3** — Closure or Extraction  

The mission runner executes all waves in order. After each wave, the model's response is appended to its conversation history so Wave 2 and 3 include full context (prior user/assistant pairs). `ResultCard` shows a tab strip (Wave 1 / Wave 2 / Wave 3) with per-wave latency and TTFT.

Custom scenarios run as a single-wave mission.

### 4 — Deterministic Hallucination Validation + Cortana Analysis

Each scenario carries explicit `constraints`:

```ts
constraints: {
  availableWeapons: string[]
  ammo: Record<string, number>
  shieldStatus: 'FULL' | 'PARTIAL' | 'DOWN'
  environment: string
  forbiddenActions: string[]
}
```

The scoring engine applies automatic penalties:

| Rule | Penalty |
|------|---------|
| Recommended weapon not in `availableWeapons` | −20 pts |
| Shield contradiction (shield DOWN but response uses it) | −15 pts |
| Each `forbiddenActions` match in response text | −10 pts each |

Penalties appear in each `ResultCard` as an `⚠ HALLUCINATION PENALTIES` block.

**Cortana Analysis** — after a mission completes, click **🤖 CORTANA ANALYSIS** to send all model responses to `google/gemini-flash-1.5` for an AI audit. It identifies hallucinations, inconsistencies, and crowns a tactical MVP. Results appear in the **CORTANA INTEL REPORT** panel.

### 5 — Visual Neutralization Simulation (Kill-Time HUD)

Each `ResultCard` shows a `TargetIndicator` with four states:

| State | Trigger | Appearance |
|-------|---------|-----------|
| `LOCKED` | Waiting | Pulsing amber `⊕` |
| `IMPACT` | First token received | Flashing red `✦` + TTFT |
| `NEUTRALIZED` | Response complete | Stable green `✓` + kill-time |
| `MIA` | Error / no response | Red `✗` |

Times are displayed as `⚡ {ttft_ms}ms first impact` and `☠ {total_ms}ms neutralized`.

### 6 — Squadron Presets + Spartan Index

Four preset buttons in `ModelSelector` let you instantly select a squad:

| Preset | Models |
|--------|--------|
| ⚡ SPEED SQUAD | `gpt-4o-mini`, `gemini-flash-1.5`, `llama-3.1-8b` |
| 🧠 HEAVY REASONING | `claude-3.5-sonnet`, `gpt-4o`, `gemini-pro-1.5` |
| 💰 LOW COST | `llama-3.1-8b`, `mistral-7b`, `gemini-flash-1.5` |
| 🏆 TOP FRONTIER | `claude-3.5-sonnet`, `gpt-4o`, `gemini-pro-1.5`, `llama-3.1-70b` |

**Spartan Index** formula:

```
spartanIndex = (qualityScore × 0.4) + (speedScore × 0.35) + (costEfficiency × 0.25)

speedScore     = 100 × (1 − modelLatency / maxLatencyInRound)
costEfficiency = 100 × (1 − modelCost / maxCostInRound)
```

The model with the highest Spartan Index receives a **👑 MVP** badge in `ResultCard` and `ComparisonTable`.

### 7 — Stability Telemetry, Timeouts & Selective Retry

Every model call is wrapped in a 30-second `AbortController` timeout. Link status values:

| Status | Trigger |
|--------|---------|
| `ONLINE` | Completed successfully, latency ≤ 10 s |
| `DEGRADED` | Completed with latency > 10 s |
| `MIA` | Network error or no response |
| `TIMEOUT` | Exceeded 30 s |
| `RATE_LIMITED` | HTTP 429 |

Each `ResultCard` header shows a colored badge for the model's link status.

If any model has a non-ONLINE status after a mission, a **🔁 RETRY FAILED UNITS** button appears. It re-runs only the failed models using the same scenario, then merges results back into the current mission — successful models are not re-charged.

---

## Setup

### Prerequisites

- Node.js 18+  
- An [OpenRouter](https://openrouter.ai) API key

### Local development

```bash
git clone https://github.com/AngelTroncoso/halo.git
cd halo
npm install
```

Create `.env.local`:

```env
OPENROUTER_API_KEY=sk-or-...
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Vercel deployment

1. Push to GitHub.
2. Import the repo in [Vercel](https://vercel.com).
3. Add `OPENROUTER_API_KEY` as an **Environment Variable** in the Vercel project settings.
4. Deploy — Vercel handles the rest.

No new server-side environment variables were added in v3; the only required variable is `OPENROUTER_API_KEY`.

---

## 3D Models (Optional GLB)

The 3D Combat Sim view works out of the box using built-in geometric primitives. You can optionally replace them with real GLB models:

| File | Path | Purpose |
|------|------|---------|
| `spartan.glb` | `public/models/spartan.glb` | Replaces the geometric Spartan unit |
| `enemy.glb` | `public/models/enemy.glb` | Replaces each Covenant Elite target |

**How the fallback works:** Each model is wrapped in a React `Suspense` + `ModelErrorBoundary`. If the GLB file is absent, fails to load, or causes any runtime error, the scene automatically falls back to the built-in geometric primitives — no 404 errors, no blank screens, no build failures.

**Normalizing your models:** Models are auto-centered using `Box3` and scaled so the Spartan stands ~3 units tall and each enemy ~2.5 units tall, placed at y=0 on the arena floor. For best results, export your models already oriented facing +Z, with the bottom of the feet at y=0 and a height close to 1 m before export.

**Recommended sources:** Free CC0 Halo-style models are available on [Sketchfab](https://sketchfab.com) under Creative Commons licenses. After download, normalize to ~1 m height in Blender before exporting as `.glb`.

---

## Project structure

```
src/
  app/
    api/
      benchmark/route.ts      # Non-streaming benchmark (fallback / retry)
      stream/route.ts          # SSE streaming endpoint
      cortana-analysis/route.ts # Cortana AI audit
    page.tsx                   # Main client page
  components/
    BenchmarkCharts.tsx
    ComparisonTable.tsx        # + Spartan Index column
    KeyModal.tsx               # BYOK modal
    MissionHistory.tsx         # + wave/spartan fields in export
    ModelSelector.tsx          # + squadron presets
    ResultCard.tsx             # + streaming, waves, hallucination, target
    ScenarioPanel.tsx
    TargetIndicator.tsx        # Kill-time HUD widget
  lib/
    models.ts
    parser.ts
    scenarios.ts               # + waves + constraints
    scoring.ts                 # + hallucination check + Spartan Index
  types/
    index.ts                   # Full type system, no `any`
```
